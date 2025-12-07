import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import './ResponseList.css';

function ResponseList() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [responses, setResponses] = useState([]);
    const [form, setForm] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchData();
    }, [id]);

    const fetchData = async () => {
        try {
            const [formRes, responsesRes] = await Promise.all([
                api.get(`/api/forms/${id}`),
                api.get(`/api/forms/${id}/responses`)
            ]);

            setForm(formRes.data.form);
            setResponses(responsesRes.data.responses);
        } catch (error) {
            console.error('Error fetching data:', error);
            alert('Failed to load responses');
        } finally {
            setLoading(false);
        }
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleString();
    };

    const getAnswerPreview = (answers) => {
        const entries = Object.entries(answers).slice(0, 3);
        return entries.map(([key, value]) => {
            const displayValue = Array.isArray(value) ? value.join(', ') : String(value);
            return `${key}: ${displayValue.substring(0, 30)}${displayValue.length > 30 ? '...' : ''}`;
        }).join(' | ');
    };

    if (loading) {
        return <div className="loading">Loading responses...</div>;
    }

    return (
        <div className="container">
            <div className="header">
                <h1>Responses: {form?.title}</h1>
                <button onClick={() => navigate('/dashboard')} className="btn-secondary">
                    Back to Dashboard
                </button>
            </div>

            {responses.length === 0 ? (
                <div className="empty-state">
                    <h2>No responses yet</h2>
                    <p>Share your form to start collecting responses</p>
                    <button onClick={() => navigate(`/form/${id}`)}>
                        View Form
                    </button>
                </div>
            ) : (
                <div className="responses-container">
                    <div className="responses-stats">
                        <p>Total Responses: <strong>{responses.length}</strong></p>
                    </div>

                    <div className="responses-table">
                        <table>
                            <thead>
                                <tr>
                                    <th>Submission ID</th>
                                    <th>Created At</th>
                                    <th>Status</th>
                                    <th>Preview</th>
                                </tr>
                            </thead>
                            <tbody>
                                {responses.map((response) => (
                                    <tr key={response._id}>
                                        <td className="mono">{response._id.substring(0, 8)}...</td>
                                        <td>{formatDate(response.createdAt)}</td>
                                        <td>
                                            {response.deletedInAirtable ? (
                                                <span className="status-deleted">Deleted in Airtable</span>
                                            ) : (
                                                <span className="status-active">Active</span>
                                            )}
                                        </td>
                                        <td className="preview">{getAnswerPreview(response.answers)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
}

export default ResponseList;
