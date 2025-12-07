import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import api from '../utils/api';

function OAuthCallback({ setUser }) {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();

    useEffect(() => {
        const handleCallback = async () => {
            const authStatus = searchParams.get('auth');
            const error = searchParams.get('error');

            if (error) {
                alert('Authentication failed. Please try again.');
                navigate('/login');
                return;
            }

            if (authStatus === 'success') {
                try {
                    // Get user info
                    const response = await api.get('/auth/me');
                    setUser(response.data.user);
                    navigate('/dashboard');
                } catch (error) {
                    console.error('Error fetching user:', error);
                    navigate('/login');
                }
            } else {
                navigate('/login');
            }
        };

        handleCallback();
    }, [navigate, searchParams, setUser]);

    return (
        <div className="loading">
            Completing authentication...
        </div>
    );
}

export default OAuthCallback;
