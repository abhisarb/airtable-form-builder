import express from 'express';
import Form from '../models/Form.js';
import { authenticateUser } from '../middleware/auth.js';
import { validateConditionalRules } from '../utils/conditionalLogic.js';

const router = express.Router();

/**
 * POST /api/forms
 * Create a new form
 */
router.post('/', authenticateUser, async (req, res) => {
    try {
        const { title, airtableBaseId, airtableTableId, questions } = req.body;

        // Validate required fields
        if (!title || !airtableBaseId || !airtableTableId || !questions) {
            return res.status(400).json({ error: 'Missing required fields' });
        }

        // Validate conditional rules
        const validation = validateConditionalRules(questions);
        if (!validation.isValid) {
            return res.status(400).json({
                error: 'Invalid conditional rules',
                details: validation.errors
            });
        }

        // Create form
        const form = new Form({
            owner: req.user._id,
            title,
            airtableBaseId,
            airtableTableId,
            questions
        });

        await form.save();

        res.status(201).json({
            message: 'Form created successfully',
            form
        });
    } catch (error) {
        console.error('Error creating form:', error);
        res.status(500).json({ error: 'Failed to create form' });
    }
});

/**
 * GET /api/forms
 * Get all forms for authenticated user
 */
router.get('/', authenticateUser, async (req, res) => {
    try {
        const forms = await Form.find({ owner: req.user._id })
            .select('title airtableBaseId airtableTableId createdAt updatedAt')
            .sort({ createdAt: -1 });

        res.json({ forms });
    } catch (error) {
        console.error('Error fetching forms:', error);
        res.status(500).json({ error: 'Failed to fetch forms' });
    }
});

/**
 * GET /api/forms/:id
 * Get a specific form by ID
 */
router.get('/:id', async (req, res) => {
    try {
        const form = await Form.findById(req.params.id);

        if (!form) {
            return res.status(404).json({ error: 'Form not found' });
        }

        res.json({ form });
    } catch (error) {
        console.error('Error fetching form:', error);
        res.status(500).json({ error: 'Failed to fetch form' });
    }
});

/**
 * PUT /api/forms/:id
 * Update a form
 */
router.put('/:id', authenticateUser, async (req, res) => {
    try {
        const form = await Form.findById(req.params.id);

        if (!form) {
            return res.status(404).json({ error: 'Form not found' });
        }

        // Check ownership
        if (form.owner.toString() !== req.user._id.toString()) {
            return res.status(403).json({ error: 'Not authorized to update this form' });
        }

        const { title, questions } = req.body;

        // Validate conditional rules if questions are being updated
        if (questions) {
            const validation = validateConditionalRules(questions);
            if (!validation.isValid) {
                return res.status(400).json({
                    error: 'Invalid conditional rules',
                    details: validation.errors
                });
            }
            form.questions = questions;
        }

        if (title) form.title = title;

        await form.save();

        res.json({
            message: 'Form updated successfully',
            form
        });
    } catch (error) {
        console.error('Error updating form:', error);
        res.status(500).json({ error: 'Failed to update form' });
    }
});

/**
 * DELETE /api/forms/:id
 * Delete a form
 */
router.delete('/:id', authenticateUser, async (req, res) => {
    try {
        const form = await Form.findById(req.params.id);

        if (!form) {
            return res.status(404).json({ error: 'Form not found' });
        }

        // Check ownership
        if (form.owner.toString() !== req.user._id.toString()) {
            return res.status(403).json({ error: 'Not authorized to delete this form' });
        }

        await Form.findByIdAndDelete(req.params.id);

        res.json({ message: 'Form deleted successfully' });
    } catch (error) {
        console.error('Error deleting form:', error);
        res.status(500).json({ error: 'Failed to delete form' });
    }
});

export default router;
