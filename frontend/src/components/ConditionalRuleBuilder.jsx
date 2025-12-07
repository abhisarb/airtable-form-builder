import { useState } from 'react';
import './ConditionalRuleBuilder.css';

function ConditionalRuleBuilder({ rules, questions, currentIndex, onChange }) {
    const [isEnabled, setIsEnabled] = useState(rules !== null);

    const handleToggle = () => {
        if (isEnabled) {
            onChange(null);
            setIsEnabled(false);
        } else {
            onChange({
                logic: 'AND',
                conditions: []
            });
            setIsEnabled(true);
        }
    };

    const handleLogicChange = (logic) => {
        onChange({ ...rules, logic });
    };

    const addCondition = () => {
        onChange({
            ...rules,
            conditions: [
                ...rules.conditions,
                { questionKey: '', operator: 'equals', value: '' }
            ]
        });
    };

    const updateCondition = (index, updates) => {
        const newConditions = [...rules.conditions];
        newConditions[index] = { ...newConditions[index], ...updates };
        onChange({ ...rules, conditions: newConditions });
    };

    const removeCondition = (index) => {
        onChange({
            ...rules,
            conditions: rules.conditions.filter((_, i) => i !== index)
        });
    };

    // Get available questions (excluding current question)
    const availableQuestions = questions.filter((_, i) => i < currentIndex);

    if (!isEnabled) {
        return (
            <button type="button" onClick={handleToggle} className="btn-secondary">
                Add Conditional Logic
            </button>
        );
    }

    return (
        <div className="conditional-builder">
            <div className="conditional-header">
                <label>Show this question when:</label>
                <button type="button" onClick={handleToggle} className="btn-danger btn-sm">
                    Remove Logic
                </button>
            </div>

            {rules.conditions.length > 1 && (
                <div className="logic-selector">
                    <label>
                        <input
                            type="radio"
                            value="AND"
                            checked={rules.logic === 'AND'}
                            onChange={(e) => handleLogicChange(e.target.value)}
                        />
                        ALL conditions match (AND)
                    </label>
                    <label>
                        <input
                            type="radio"
                            value="OR"
                            checked={rules.logic === 'OR'}
                            onChange={(e) => handleLogicChange(e.target.value)}
                        />
                        ANY condition matches (OR)
                    </label>
                </div>
            )}

            <div className="conditions-list">
                {rules.conditions.map((condition, index) => (
                    <div key={index} className="condition-row">
                        <select
                            value={condition.questionKey}
                            onChange={(e) => updateCondition(index, { questionKey: e.target.value })}
                        >
                            <option value="">-- Select Question --</option>
                            {availableQuestions.map((q, i) => (
                                <option key={i} value={q.questionKey}>
                                    {q.label}
                                </option>
                            ))}
                        </select>

                        <select
                            value={condition.operator}
                            onChange={(e) => updateCondition(index, { operator: e.target.value })}
                        >
                            <option value="equals">equals</option>
                            <option value="notEquals">not equals</option>
                            <option value="contains">contains</option>
                        </select>

                        <input
                            type="text"
                            value={condition.value}
                            onChange={(e) => updateCondition(index, { value: e.target.value })}
                            placeholder="Value"
                        />

                        <button
                            type="button"
                            onClick={() => removeCondition(index)}
                            className="btn-danger btn-sm"
                        >
                            ✕
                        </button>
                    </div>
                ))}
            </div>

            <button type="button" onClick={addCondition} className="btn-secondary btn-sm">
                + Add Condition
            </button>
        </div>
    );
}

export default ConditionalRuleBuilder;
