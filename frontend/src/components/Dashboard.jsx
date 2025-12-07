import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import './Dashboard.css';

function Dashboard({ user }) {
    const navigate = useNavigate();
    const [forms, setForms] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchForms();
    }, []);

    const fetchForms = async () => {
        try {
            const response = await api.get('/api/forms');
            setForms(response.data.forms);
        } catch (error) {
            console.error('Error fetching forms:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = async () => {
        try {
            await api.post('/auth/logout');
            localStorage.removeItem('token');
            navigate('/login');
        } catch (error) {
            console.error('Logout error:', error);
        }
    };

    const handleDeleteForm = async (formId) => {
        if (!confirm('Are you sure you want to delete this form?')) {
            return;
        }

        try {
            await api.delete(`/api/forms/${formId}`);
            setForms(forms.filter(f => f._id !== formId));
        } catch (error) {
            console.error('Error deleting form:', error);
            alert('Failed to delete form');
        }
    };

    return (
        <div className="container">
            <div className="header">
                <h1>My Forms</h1>
                <div>
                    <button onClick={() => navigate('/forms/new')} style={{ marginRight: '1rem' }}>
                        Create New Form
                    </button>
                    <button onClick={handleLogout} className="btn-secondary">
                        Logout
                    </button>
                </div>
            </div>

            {loading ? (
                <div>Loading forms...</div>
            ) : forms.length === 0 ? (
                <div className="empty-state">
                    <h2>No forms yet</h2>
                    <p>Create your first form to get started</p>
                    <button onClick={() => navigate('/forms/new')}>
                        Create Form
                    </button>
                </div>
            ) : (
                <div className="forms-grid">
                    {forms.map(form => (
                        <div key={form._id} className="form-card">
                            <h3>{form.title}</h3>
                            <p className="form-meta">
                                Created: {new Date(form.createdAt).toLocaleDateString()}
                            </p>
                            <div className="form-actions">
                                <button onClick={() => navigate(`/form/${form._id}`)}>
                                    View Form
                                </button>
                                <button onClick={() => navigate(`/forms/${form._id}/responses`)}>
                                    Responses
                                </button>
                                <button
                                    onClick={() => handleDeleteForm(form._id)}
                                    className="btn-danger"
                                >
                                    Delete
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

export default Dashboard;
