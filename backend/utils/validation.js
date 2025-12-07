import { shouldShowQuestion } from './conditionalLogic.js';

/**
 * Validate form response against form definition
 */
export function validateFormResponse(form, answers) {
    const errors = [];

    // Get visible questions based on conditional logic
    const visibleQuestions = form.questions.filter(question =>
        shouldShowQuestion(question.conditionalRules, answers)
    );

    // Check required fields
    visibleQuestions.forEach(question => {
        if (question.required && !answers[question.questionKey]) {
            errors.push({
                field: question.questionKey,
                message: `${question.label} is required`
            });
        }
    });

    // Validate field types
    Object.keys(answers).forEach(key => {
        const question = form.questions.find(q => q.questionKey === key);

        if (!question) {
            errors.push({
                field: key,
                message: 'Unknown field'
            });
            return;
        }

        const value = answers[key];
        const typeError = validateFieldType(question.type, value, question.options);

        if (typeError) {
            errors.push({
                field: key,
                message: typeError
            });
        }
    });

    return {
        isValid: errors.length === 0,
        errors
    };
}

/**
 * Validate field value based on type
 */
export function validateFieldType(type, value, options = []) {
    if (value === null || value === undefined || value === '') {
        return null; // Empty values are handled by required check
    }

    switch (type) {
        case 'shortText':
        case 'longText':
            if (typeof value !== 'string') {
                return 'Must be a text value';
            }
            break;

        case 'singleSelect':
            if (typeof value !== 'string') {
                return 'Must be a single selection';
            }
            if (options.length > 0 && !options.includes(value)) {
                return `Must be one of: ${options.join(', ')}`;
            }
            break;

        case 'multiSelect':
            if (!Array.isArray(value)) {
                return 'Must be an array of selections';
            }
            if (options.length > 0) {
                const invalidOptions = value.filter(v => !options.includes(v));
                if (invalidOptions.length > 0) {
                    return `Invalid options: ${invalidOptions.join(', ')}`;
                }
            }
            break;

        case 'attachment':
            if (!Array.isArray(value)) {
                return 'Must be an array of attachments';
            }
            // Basic validation - each attachment should have a url
            const invalidAttachments = value.filter(a => !a.url);
            if (invalidAttachments.length > 0) {
                return 'All attachments must have a URL';
            }
            break;

        default:
            return 'Unsupported field type';
    }

    return null;
}

/**
 * Transform form answers to Airtable field format
 */
export function transformAnswersToAirtableFields(form, answers) {
    const fields = {};

    form.questions.forEach(question => {
        const value = answers[question.questionKey];

        if (value !== undefined && value !== null && value !== '') {
            // Map questionKey to airtableFieldId
            fields[question.airtableFieldId] = value;
        }
    });

    return fields;
}
