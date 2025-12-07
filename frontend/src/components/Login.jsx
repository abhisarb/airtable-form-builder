import { useNavigate } from 'react-router-dom';
import './Login.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

function Login() {
    const navigate = useNavigate();

    const handleLogin = () => {
        // Redirect to backend OAuth endpoint
        window.location.href = `${API_URL}/auth/airtable`;
    };

    return (
        <div className="login-container">
            <div className="login-card">
                <h1>Airtable Form Builder</h1>
                <p>Create dynamic forms with your Airtable data</p>
                <button onClick={handleLogin} className="login-button">
                    Login with Airtable
                </button>
            </div>
        </div>
    );
}

export default Login;
