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
