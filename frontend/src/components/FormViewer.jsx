import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { shouldShowQuestion } from '../utils/conditionalLogic';
import './FormViewer.css';

function FormViewer() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [form, setForm] = useState(null);
    const [answers, setAnswers] = useState({});
    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [submitted, setSubmitted] = useState(false);

    useEffect(() => {
        fetchForm();
    }, [id]);

    const fetchForm = async () => {
        try {
            const response = await api.get(`/api/forms/${id}`);
            setForm(response.data.form);
        } catch (error) {
            console.error('Error fetching form:', error);
            alert('Form not found');
        } finally {
            setLoading(false);
        }
    };

    const handleInputChange = (questionKey, value) => {
        setAnswers({ ...answers, [questionKey]: value });
        // Clear error for this field
        if (errors[questionKey]) {
            const newErrors = { ...errors };
            delete newErrors[questionKey];
            setErrors(newErrors);
        }
    };

    const validateForm = () => {
        const newErrors = {};
        const visibleQuestions = form.questions.filter(q =>
            shouldShowQuestion(q.conditionalRules, answers)
        );

        visibleQuestions.forEach(question => {
            if (question.required && !answers[question.questionKey]) {
                newErrors[question.questionKey] = `${question.label} is required`;
            }
        });

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!validateForm()) {
            alert('Please fill in all required fields');
            return;
        }

        setSubmitting(true);

        try {
            await api.post(`/api/forms/${id}/submit`, { answers });
            setSubmitted(true);
        } catch (error) {
            console.error('Error submitting form:', error);
            alert(error.response?.data?.error || 'Failed to submit form');
        } finally {
            setSubmitting(false);
        }
    };

    const renderField = (question) => {
        const value = answers[question.questionKey] || '';

        switch (question.type) {
            case 'shortText':
                return (
                    <input
                        type="text"
                        value={value}
                        onChange={(e) => handleInputChange(question.questionKey, e.target.value)}
                        required={question.required}
                    />
                );

            case 'longText':
                return (
                    <textarea
                        value={value}
                        onChange={(e) => handleInputChange(question.questionKey, e.target.value)}
                        rows={4}
                        required={question.required}
                    />
                );

            case 'singleSelect':
                return (
                    <select
                        value={value}
                        onChange={(e) => handleInputChange(question.questionKey, e.target.value)}
                        required={question.required}
                    >
                        <option value="">-- Select --</option>
                        {question.options.map((option, i) => (
                            <option key={i} value={option}>{option}</option>
                        ))}
                    </select>
                );

            case 'multiSelect':
                return (
                    <div className="multi-select">
                        {question.options.map((option, i) => (
                            <label key={i} className="checkbox-label">
                                <input
                                    type="checkbox"
                                    value={option}
                                    checked={Array.isArray(value) && value.includes(option)}
                                    onChange={(e) => {
                                        const currentValues = Array.isArray(value) ? value : [];
                                        const newValues = e.target.checked
                                            ? [...currentValues, option]
                                            : currentValues.filter(v => v !== option);
                                        handleInputChange(question.questionKey, newValues);
                                    }}
                                />
                                {option}
                            </label>
                        ))}
                    </div>
                );

            case 'attachment':
                return (
                    <div className="attachment-note">
                        <p>File uploads are not supported in this demo.</p>
                        <p>In production, you would integrate with a file upload service.</p>
                    </div>
                );

            default:
                return <p>Unsupported field type</p>;
        }
    };

    if (loading) {
        return <div className="loading">Loading form...</div>;
    }

    if (!form) {
        return <div className="container">Form not found</div>;
    }

    if (submitted) {
        return (
            <div className="container">
                <div className="success-message">
                    <h1>✓ Form Submitted Successfully!</h1>
                    <p>Thank you for your submission.</p>
                    <button onClick={() => window.location.reload()}>
                        Submit Another Response
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="container">
            <div className="form-viewer">
                <h1>{form.title}</h1>

                <form onSubmit={handleSubmit}>
                    {form.questions.map((question, index) => {
                        const isVisible = shouldShowQuestion(question.conditionalRules, answers);

                        if (!isVisible) return null;

                        return (
                            <div key={index} className="form-group">
                                <label>
                                    {question.label}
                                    {question.required && <span className="required">*</span>}
                                </label>
                                {renderField(question)}
                                {errors[question.questionKey] && (
                                    <div className="error">{errors[question.questionKey]}</div>
                                )}
                            </div>
                        );
                    })}

                    <div className="form-actions">
                        <button type="submit" disabled={submitting}>
                            {submitting ? 'Submitting...' : 'Submit'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default FormViewer;
