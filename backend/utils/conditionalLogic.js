/**
 * Evaluates whether a question should be shown based on conditional rules
 * @param {Object|null} rules - Conditional rules object with logic and conditions
 * @param {Object} answersSoFar - Current form answers as key-value pairs
 * @returns {boolean} - True if question should be shown, false otherwise
 */
export function shouldShowQuestion(rules, answersSoFar) {
    // If no rules, always show the question
    if (!rules || !rules.conditions || rules.conditions.length === 0) {
        return true;
    }

    // Evaluate each condition
    const results = rules.conditions.map(condition => {
        const answer = answersSoFar[condition.questionKey];

        // Handle missing values - return false for missing answers
        if (answer === undefined || answer === null) {
            return false;
        }

        switch (condition.operator) {
            case 'equals':
                return answer === condition.value;

            case 'notEquals':
                return answer !== condition.value;

            case 'contains':
                // Handle array values (multi-select)
                if (Array.isArray(answer)) {
                    return answer.includes(condition.value);
                }
                // Handle string values
                return String(answer).includes(String(condition.value));

            default:
                return false;
        }
    });

    // Combine results based on logic operator
    return rules.logic === 'AND'
        ? results.every(r => r)
        : results.some(r => r);
}

/**
 * Validates all conditional rules in a form
 * @param {Array} questions - Array of question objects
 * @returns {Object} - Validation result with isValid and errors
 */
export function validateConditionalRules(questions) {
    const errors = [];
    const questionKeys = new Set(questions.map(q => q.questionKey));

    questions.forEach((question, index) => {
        if (question.conditionalRules && question.conditionalRules.conditions) {
            question.conditionalRules.conditions.forEach((condition, condIndex) => {
                // Check if referenced question exists
                if (!questionKeys.has(condition.questionKey)) {
                    errors.push({
                        questionIndex: index,
                        conditionIndex: condIndex,
                        error: `Referenced question '${condition.questionKey}' does not exist`
                    });
                }

                // Check for circular dependencies (question referencing itself)
                if (condition.questionKey === question.questionKey) {
                    errors.push({
                        questionIndex: index,
                        conditionIndex: condIndex,
                        error: 'Question cannot reference itself in conditional rules'
                    });
                }
            });
        }
    });

    return {
        isValid: errors.length === 0,
        errors
    };
}
