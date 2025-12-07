import express from 'express';
import Form from '../models/Form.js';
import Response from '../models/Response.js';
import User from '../models/User.js';
import { validateFormResponse, transformAnswersToAirtableFields } from '../utils/validation.js';
import { createRecord } from '../utils/airtable.js';

const router = express.Router();

/**
 * POST /api/forms/:formId/submit
 * Submit a form response
 */
router.post('/forms/:formId/submit', async (req, res) => {
    try {
        const { formId } = req.params;
        const { answers } = req.body;

        // Get form
        const form = await Form.findById(formId).populate('owner');

        if (!form) {
            return res.status(404).json({ error: 'Form not found' });
        }

        // Validate response
        const validation = validateFormResponse(form, answers);
        if (!validation.isValid) {
            return res.status(400).json({
                error: 'Validation failed',
                details: validation.errors
            });
        }

        // Get user's access token
        const user = await User.findById(form.owner._id);
        if (!user) {
            return res.status(500).json({ error: 'Form owner not found' });
        }

        // Transform answers to Airtable field format
        const airtableFields = transformAnswersToAirtableFields(form, answers);

        // Create record in Airtable
        const airtableRecord = await createRecord(
            form.airtableBaseId,
            form.airtableTableId,
            airtableFields,
            user.accessToken
        );

        // Save response to database
        const response = new Response({
            formId: form._id,
            airtableRecordId: airtableRecord.id,
            answers
        });

        await response.save();

        res.status(201).json({
            message: 'Form submitted successfully',
            responseId: response._id,
            airtableRecordId: airtableRecord.id
        });
    } catch (error) {
        console.error('Error submitting form:', error);
        res.status(500).json({ error: 'Failed to submit form' });
    }
});

/**
 * GET /api/forms/:formId/responses
 * Get all responses for a form
 */
router.get('/forms/:formId/responses', async (req, res) => {
    try {
        const { formId } = req.params;

        // Verify form exists
        const form = await Form.findById(formId);
        if (!form) {
            return res.status(404).json({ error: 'Form not found' });
        }

        // Get responses
        const responses = await Response.find({ formId })
            .sort({ createdAt: -1 })
            .select('airtableRecordId answers deletedInAirtable createdAt updatedAt');

        res.json({
            responses,
            total: responses.length
        });
    } catch (error) {
        console.error('Error fetching responses:', error);
        res.status(500).json({ error: 'Failed to fetch responses' });
    }
});

export default router;
