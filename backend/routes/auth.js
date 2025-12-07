import express from 'express';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import User from '../models/User.js';
import { exchangeCodeForToken } from '../utils/airtable.js';
import { generateToken } from '../middleware/auth.js';

const router = express.Router();

/**
 * GET /auth/airtable
 * Redirect to Airtable OAuth authorization page
 */
router.get('/airtable', (req, res) => {
    const state = Math.random().toString(36).substring(7) + Date.now().toString(36);

    // Generate PKCE code_verifier and code_challenge
    const codeVerifier = crypto.randomBytes(32).toString('base64url');
    const codeChallenge = crypto.createHash('sha256')
        .update(codeVerifier)
        .digest('base64url');

    // Store state and code_verifier in session for validation
    req.session.oauthState = state;
    req.session.codeVerifier = codeVerifier;

    const authUrl = new URL('https://airtable.com/oauth2/v1/authorize');
    authUrl.searchParams.append('client_id', process.env.AIRTABLE_CLIENT_ID);
    authUrl.searchParams.append('redirect_uri', process.env.AIRTABLE_REDIRECT_URI);
    authUrl.searchParams.append('response_type', 'code');
    authUrl.searchParams.append('state', state);
    authUrl.searchParams.append('scope', 'data.records:read data.records:write schema.bases:read');
    authUrl.searchParams.append('code_challenge', codeChallenge);
    authUrl.searchParams.append('code_challenge_method', 'S256');

    // Debug logging
    console.log('\n🔐 OAuth Authorization Request:');
    console.log('Client ID:', process.env.AIRTABLE_CLIENT_ID);
    console.log('Redirect URI:', process.env.AIRTABLE_REDIRECT_URI);
    console.log('State:', state);
    console.log('Code Challenge:', codeChallenge);
    console.log('Session ID:', req.sessionID);
    console.log('Full URL:', authUrl.toString());
    console.log('');

    // IMPORTANT: Save session before redirecting
    req.session.save((err) => {
        if (err) {
            console.error('Session save error:', err);
            return res.status(500).json({ error: 'Session error' });
        }
        res.redirect(authUrl.toString());
    });
});

/**
 * GET /auth/callback
 * Handle OAuth callback from Airtable
 */
router.get('/callback', async (req, res) => {
    const { code, state, error, error_description } = req.query;

    // Debug logging
    console.log('\n📥 OAuth Callback Received:');
    console.log('Query params:', req.query);
    console.log('Session state:', req.session.oauthState);
    console.log('Received state:', state);
    console.log('Code present:', !!code);
    console.log('Error:', error);
    console.log('');

    if (error) {
        console.error('OAuth error:', error, error_description);
        const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
        return res.redirect(`${frontendUrl}/login?error=${error}`);
    }

    // Validate state parameter
    if (!state || state !== req.session.oauthState) {
        console.error('State validation failed');
        const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
        return res.redirect(`${frontendUrl}/login?error=state_mismatch`);
    }

    // Clear the state from session
    delete req.session.oauthState;

    if (!code) {
        console.error('No authorization code received');
        return res.status(400).json({ error: 'Authorization code missing' });
    }

    try {
        // Get code_verifier from session
        const codeVerifier = req.session.codeVerifier;

        // Clear the state and code_verifier from session
        delete req.session.oauthState;
        delete req.session.codeVerifier;

        // Exchange code for tokens with PKCE
        const tokenData = await exchangeCodeForToken(code, codeVerifier);

        const { access_token, refresh_token, expires_in } = tokenData;

        // Get user info from Airtable
        // Note: Airtable doesn't provide a user info endpoint, so we'll use a placeholder
        // In production, you might want to fetch the first base to verify the token works
        const airtableUserId = `airtable_${Date.now()}`; // Placeholder
        const email = 'user@example.com'; // Placeholder

        // Calculate token expiration
        const tokenExpiresAt = new Date(Date.now() + expires_in * 1000);

        // Find or create user
        let user = await User.findOne({ airtableUserId });

        if (user) {
            // Update existing user
            user.accessToken = access_token;
            user.refreshToken = refresh_token;
            user.tokenExpiresAt = tokenExpiresAt;
            await user.save();
        } else {
            // Create new user
            user = new User({
                airtableUserId,
                email,
                accessToken: access_token,
                refreshToken: refresh_token,
                tokenExpiresAt
            });
            await user.save();
        }

        // Generate JWT for our app
        const jwtToken = generateToken(user._id);

        // Set cookie and redirect to frontend
        res.cookie('token', jwtToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
        });

        // Redirect to frontend with success
        const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
        res.redirect(`${frontendUrl}/dashboard?auth=success`);
    } catch (error) {
        console.error('OAuth callback error:', error);
        const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
        res.redirect(`${frontendUrl}/login?error=auth_failed`);
    }
});

/**
 * GET /auth/me
 * Get current authenticated user
 */
router.get('/me', async (req, res) => {
    try {
        const token = req.cookies.token;

        if (!token) {
            return res.status(401).json({ error: 'Not authenticated' });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(decoded.userId).select('-accessToken -refreshToken');

        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        res.json({ user });
    } catch (error) {
        console.error('Get user error:', error);
        res.status(401).json({ error: 'Invalid token' });
    }
});

/**
 * POST /auth/logout
 * Logout user
 */
router.post('/logout', (req, res) => {
    res.clearCookie('token');
    res.json({ message: 'Logged out successfully' });
});

export default router;
