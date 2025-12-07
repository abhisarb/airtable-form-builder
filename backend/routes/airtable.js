import express from 'express';
import { authenticateUser } from '../middleware/auth.js';
import { getUserBases, getBaseTables, getTableFields, filterSupportedFields } from '../utils/airtable.js';

const router = express.Router();

/**
 * GET /api/airtable/bases
 * Get user's Airtable bases
 */
router.get('/bases', authenticateUser, async (req, res) => {
    try {
        const bases = await getUserBases(req.user.accessToken);
        res.json({ bases });
    } catch (error) {
        console.error('Error fetching bases:', error);
        res.status(500).json({ error: 'Failed to fetch bases' });
    }
});

/**
 * GET /api/airtable/bases/:baseId/tables
 * Get tables from a specific base
 */
router.get('/bases/:baseId/tables', authenticateUser, async (req, res) => {
    try {
        const { baseId } = req.params;
        const tables = await getBaseTables(baseId, req.user.accessToken);
        res.json({ tables });
    } catch (error) {
        console.error('Error fetching tables:', error);
        res.status(500).json({ error: 'Failed to fetch tables' });
    }
});

/**
 * GET /api/airtable/bases/:baseId/tables/:tableId/fields
 * Get fields from a specific table (filtered to supported types)
 */
router.get('/bases/:baseId/tables/:tableId/fields', authenticateUser, async (req, res) => {
    try {
        const { baseId, tableId } = req.params;
        const fields = await getTableFields(baseId, tableId, req.user.accessToken);
        const supportedFields = filterSupportedFields(fields);

        res.json({ fields: supportedFields });
    } catch (error) {
        console.error('Error fetching fields:', error);
        res.status(500).json({ error: 'Failed to fetch fields' });
    }
});

export default router;
