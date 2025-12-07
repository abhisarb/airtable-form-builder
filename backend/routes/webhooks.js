import express from 'express';
import Response from '../models/Response.js';

const router = express.Router();

/**
 * POST /api/webhooks/airtable
 * Handle Airtable webhook events
 */
router.post('/airtable', async (req, res) => {
    try {
        // Verify webhook (in production, verify signature)
        const webhookSecret = req.headers['x-airtable-webhook-secret'];

        if (process.env.AIRTABLE_WEBHOOK_SECRET &&
            webhookSecret !== process.env.AIRTABLE_WEBHOOK_SECRET) {
            return res.status(401).json({ error: 'Invalid webhook secret' });
        }

        const { baseId, webhookId, timestamp, actionMetadata } = req.body;

        // Process webhook payload
        if (!actionMetadata || !actionMetadata.dataChangeDetails) {
            return res.status(400).json({ error: 'Invalid webhook payload' });
        }

        const { dataChangeDetails } = actionMetadata;
        const { changedRecordsById } = dataChangeDetails;

        // Process each changed record
        for (const [recordId, changeData] of Object.entries(changedRecordsById)) {
            await handleRecordChange(recordId, changeData);
        }

        res.json({ message: 'Webhook processed successfully' });
    } catch (error) {
        console.error('Webhook error:', error);
        res.status(500).json({ error: 'Failed to process webhook' });
    }
});

/**
 * Handle individual record changes
 */
async function handleRecordChange(recordId, changeData) {
    try {
        const { current, previous } = changeData;

        // Find response by Airtable record ID
        const response = await Response.findOne({ airtableRecordId: recordId });

        if (!response) {
            console.log(`No response found for record ${recordId}`);
            return;
        }

        // Handle deletion
        if (!current && previous) {
            console.log(`Record ${recordId} was deleted`);
            response.deletedInAirtable = true;
            await response.save();
            return;
        }

        // Handle update
        if (current && previous) {
            console.log(`Record ${recordId} was updated`);
            // Update the answers with new data from Airtable
            // Note: We need to transform Airtable fields back to our answer format
            // For now, we'll just update the timestamp
            response.updatedAt = new Date();
            await response.save();
            return;
        }

        // Handle creation (new record created in Airtable)
        if (current && !previous) {
            console.log(`New record ${recordId} was created`);
            // This shouldn't happen in our flow, but log it
        }
    } catch (error) {
        console.error(`Error handling record change for ${recordId}:`, error);
    }
}

export default router;
