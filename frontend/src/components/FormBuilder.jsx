import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../utils/api';
import ConditionalRuleBuilder from './ConditionalRuleBuilder';
import './FormBuilder.css';

function FormBuilder() {
    const navigate = useNavigate();
    const { id } = useParams();
    const [loading, setLoading] = useState(false);
    const [bases, setBases] = useState([]);
    const [tables, setTables] = useState([]);
    const [fields, setFields] = useState([]);

    const [formData, setFormData] = useState({
        title: '',
        airtableBaseId: '',
        airtableTableId: '',
        questions: []
    });

    const [selectedFields, setSelectedFields] = useState([]);

    useEffect(() => {
        fetchBases();
    }, []);

    const fetchBases = async () => {
        try {
            const response = await api.get('/api/airtable/bases');
            setBases(response.data.bases);
        } catch (error) {
            console.error('Error fetching bases:', error);
            alert('Failed to fetch Airtable bases');
        }
    };

    const handleBaseChange = async (baseId) => {
        setFormData({ ...formData, airtableBaseId: baseId, airtableTableId: '', questions: [] });
        setTables([]);
        setFields([]);
        setSelectedFields([]);

        if (!baseId) return;

        try {
            const response = await api.get(`/api/airtable/bases/${baseId}/tables`);
            setTables(response.data.tables);
        } catch (error) {
            console.error('Error fetching tables:', error);
            alert('Failed to fetch tables');
        }
    };

    const handleTableChange = async (tableId) => {
        setFormData({ ...formData, airtableTableId: tableId, questions: [] });
        setFields([]);
        setSelectedFields([]);

        if (!tableId) return;

        try {
            const response = await api.get(
                `/api/airtable/bases/${formData.airtableBaseId}/tables/${tableId}/fields`
            );
            setFields(response.data.fields);
        } catch (error) {
            console.error('Error fetching fields:', error);
            alert('Failed to fetch fields');
        }
    };

    const handleFieldToggle = (field) => {
        const exists = selectedFields.find(f => f.id === field.id);

        if (exists) {
            setSelectedFields(selectedFields.filter(f => f.id !== field.id));
        } else {
            setSelectedFields([...selectedFields, field]);
        }
    };

    const handleQuestionUpdate = (index, updates) => {
        const newQuestions = [...formData.questions];
        newQuestions[index] = { ...newQuestions[index], ...updates };
        setFormData({ ...formData, questions: newQuestions });
    };

    const generateQuestions = () => {
        const questions = selectedFields.map((field, index) => ({
            questionKey: `q_${index}`,
            airtableFieldId: field.id,
            label: field.name,
            type: field.mappedType,
            required: false,
            options: field.options?.choices?.map(c => c.name) || [],
            conditionalRules: null
        }));

        setFormData({ ...formData, questions });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.title || !formData.airtableBaseId || !formData.airtableTableId) {
            alert('Please fill in all required fields');
            return;
        }

        if (formData.questions.length === 0) {
            alert('Please add at least one question');
            return;
        }

        setLoading(true);

        try {
            await api.post('/api/forms', formData);
            alert('Form created successfully!');
            navigate('/dashboard');
        } catch (error) {
            console.error('Error creating form:', error);
            alert(error.response?.data?.error || 'Failed to create form');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container">
            <div className="header">
                <h1>Form Builder</h1>
                <button onClick={() => navigate('/dashboard')} className="btn-secondary">
                    Back to Dashboard
                </button>
            </div>

            <form onSubmit={handleSubmit}>
                <div className="form-group">
                    <label>Form Title *</label>
                    <input
                        type="text"
                        value={formData.title}
                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                        placeholder="Enter form title"
                        required
                    />
                </div>

                <div className="form-group">
                    <label>Select Airtable Base *</label>
                    <select
                        value={formData.airtableBaseId}
                        onChange={(e) => handleBaseChange(e.target.value)}
                        required
                    >
                        <option value="">-- Select Base --</option>
                        {bases.map(base => (
                            <option key={base.id} value={base.id}>{base.name}</option>
                        ))}
                    </select>
                </div>

                {formData.airtableBaseId && (
                    <div className="form-group">
                        <label>Select Table *</label>
                        <select
                            value={formData.airtableTableId}
                            onChange={(e) => handleTableChange(e.target.value)}
                            required
                        >
                            <option value="">-- Select Table --</option>
                            {tables.map(table => (
                                <option key={table.id} value={table.id}>{table.name}</option>
                            ))}
                        </select>
                    </div>
                )}

                {fields.length > 0 && (
                    <>
                        <div className="form-group">
                            <label>Select Fields to Include</label>
                            <div className="fields-list">
                                {fields.map(field => (
                                    <div key={field.id} className="field-checkbox">
                                        <input
                                            type="checkbox"
                                            id={field.id}
                                            checked={selectedFields.some(f => f.id === field.id)}
                                            onChange={() => handleFieldToggle(field)}
                                        />
                                        <label htmlFor={field.id}>
                                            {field.name} ({field.mappedType})
                                        </label>
                                    </div>
                                ))}
                            </div>
                            <button
                                type="button"
                                onClick={generateQuestions}
                                disabled={selectedFields.length === 0}
                                style={{ marginTop: '1rem' }}
                            >
                                Generate Questions
                            </button>
                        </div>
                    </>
                )}

                {formData.questions.length > 0 && (
                    <div className="questions-section">
                        <h2>Configure Questions</h2>
                        {formData.questions.map((question, index) => (
                            <div key={index} className="question-card">
                                <h3>Question {index + 1}</h3>

                                <div className="form-group">
                                    <label>Question Label</label>
                                    <input
                                        type="text"
                                        value={question.label}
                                        onChange={(e) => handleQuestionUpdate(index, { label: e.target.value })}
                                    />
                                </div>

                                <div className="form-group">
                                    <label>
                                        <input
                                            type="checkbox"
                                            checked={question.required}
                                            onChange={(e) => handleQuestionUpdate(index, { required: e.target.checked })}
                                        />
                                        Required
                                    </label>
                                </div>

                                <div className="form-group">
                                    <label>Conditional Logic</label>
                                    <ConditionalRuleBuilder
                                        rules={question.conditionalRules}
                                        questions={formData.questions}
                                        currentIndex={index}
                                        onChange={(rules) => handleQuestionUpdate(index, { conditionalRules: rules })}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                <div className="form-actions">
                    <button type="submit" disabled={loading || formData.questions.length === 0}>
                        {loading ? 'Creating...' : 'Create Form'}
                    </button>
                    <button
                        type="button"
                        onClick={() => navigate('/dashboard')}
                        className="btn-secondary"
                    >
                        Cancel
                    </button>
                </div>
            </form>
        </div>
    );
}

export default FormBuilder;
