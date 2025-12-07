import axios from 'axios';

const AIRTABLE_API_BASE = 'https://api.airtable.com/v0';
const AIRTABLE_OAUTH_BASE = 'https://airtable.com/oauth2/v1';

/**
 * Exchange OAuth authorization code for access token
 */
export async function exchangeCodeForToken(code, codeVerifier) {
    try {
        const response = await axios.post(
            `${AIRTABLE_OAUTH_BASE}/token`,
            {
                grant_type: 'authorization_code',
                code,
                redirect_uri: process.env.AIRTABLE_REDIRECT_URI,
                client_id: process.env.AIRTABLE_CLIENT_ID,
                code_verifier: codeVerifier
            },
            {
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                },
                auth: {
                    username: process.env.AIRTABLE_CLIENT_ID,
                    password: process.env.AIRTABLE_CLIENT_SECRET
                }
            }
        );

        return response.data;
    } catch (error) {
        console.error('Error exchanging code for token:', error.response?.data || error.message);
        throw new Error('Failed to exchange authorization code');
    }
}

/**
 * Refresh access token using refresh token
 */
export async function refreshAccessToken(refreshToken) {
    try {
        const response = await axios.post(
            `${AIRTABLE_OAUTH_BASE}/token`,
            {
                grant_type: 'refresh_token',
                refresh_token: refreshToken,
                client_id: process.env.AIRTABLE_CLIENT_ID
            },
            {
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                },
                auth: {
                    username: process.env.AIRTABLE_CLIENT_ID,
                    password: process.env.AIRTABLE_CLIENT_SECRET
                }
            }
        );

        return response.data;
    } catch (error) {
        console.error('Error refreshing token:', error.response?.data || error.message);
        throw new Error('Failed to refresh access token');
    }
}

/**
 * Get user's Airtable bases
 */
export async function getUserBases(accessToken) {
    try {
        const response = await axios.get(
            'https://api.airtable.com/v0/meta/bases',
            {
                headers: {
                    'Authorization': `Bearer ${accessToken}`
                }
            }
        );

        return response.data.bases;
    } catch (error) {
        console.error('Error fetching bases:', error.response?.data || error.message);
        throw new Error('Failed to fetch Airtable bases');
    }
}

/**
 * Get tables from a specific base
 */
export async function getBaseTables(baseId, accessToken) {
    try {
        const response = await axios.get(
            `https://api.airtable.com/v0/meta/bases/${baseId}/tables`,
            {
                headers: {
                    'Authorization': `Bearer ${accessToken}`
                }
            }
        );

        return response.data.tables;
    } catch (error) {
        console.error('Error fetching tables:', error.response?.data || error.message);
        throw new Error('Failed to fetch tables from base');
    }
}

/**
 * Get fields from a specific table
 */
export async function getTableFields(baseId, tableId, accessToken) {
    try {
        const response = await axios.get(
            `https://api.airtable.com/v0/meta/bases/${baseId}/tables`,
            {
                headers: {
                    'Authorization': `Bearer ${accessToken}`
                }
            }
        );

        const table = response.data.tables.find(t => t.id === tableId);
        if (!table) {
            throw new Error('Table not found');
        }

        return table.fields;
    } catch (error) {
        console.error('Error fetching fields:', error.response?.data || error.message);
        throw new Error('Failed to fetch table fields');
    }
}

/**
 * Create a new record in Airtable
 */
export async function createRecord(baseId, tableId, fields, accessToken) {
    try {
        const response = await axios.post(
            `${AIRTABLE_API_BASE}/${baseId}/${tableId}`,
            {
                fields
            },
            {
                headers: {
                    'Authorization': `Bearer ${accessToken}`,
                    'Content-Type': 'application/json'
                }
            }
        );

        return response.data;
    } catch (error) {
        console.error('Error creating record:', error.response?.data || error.message);
        throw new Error('Failed to create Airtable record');
    }
}

/**
 * Update an existing record in Airtable
 */
export async function updateRecord(baseId, tableId, recordId, fields, accessToken) {
    try {
        const response = await axios.patch(
            `${AIRTABLE_API_BASE}/${baseId}/${tableId}/${recordId}`,
            {
                fields
            },
            {
                headers: {
                    'Authorization': `Bearer ${accessToken}`,
                    'Content-Type': 'application/json'
                }
            }
        );

        return response.data;
    } catch (error) {
        console.error('Error updating record:', error.response?.data || error.message);
        throw new Error('Failed to update Airtable record');
    }
}

/**
 * Map Airtable field types to our supported types
 */
export function mapAirtableFieldType(airtableType) {
    const typeMap = {
        'singleLineText': 'shortText',
        'multilineText': 'longText',
        'singleSelect': 'singleSelect',
        'multipleSelects': 'multiSelect',
        'multipleAttachments': 'attachment'
    };

    return typeMap[airtableType] || null;
}

/**
 * Filter supported fields from Airtable fields
 */
export function filterSupportedFields(fields) {
    return fields
        .map(field => ({
            ...field,
            mappedType: mapAirtableFieldType(field.type)
        }))
        .filter(field => field.mappedType !== null);
}
