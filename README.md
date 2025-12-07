# MERN Stack Airtable Form Builder

A full-stack application that allows users to create dynamic forms using their Airtable data, with support for conditional logic, OAuth authentication, and real-time webhook synchronization.

## 🌟 Features

- **Airtable OAuth Authentication** - Secure login using Airtable credentials
- **Dynamic Form Builder** - Create forms using your Airtable bases, tables, and fields
- **Conditional Logic** - Show/hide questions based on user responses with AND/OR operators
- **Supported Field Types**:
  - Short text
  - Long text
  - Single select
  - Multi select
  - Attachment (file upload)
- **Form Submission** - Save responses to both Airtable and MongoDB
- **Response Management** - View all form submissions in a dashboard
- **Webhook Synchronization** - Keep database in sync when Airtable data changes

## 🛠️ Tech Stack

**Frontend:**
- React (Vite)
- React Router
- Axios
- CSS3

**Backend:**
- Node.js
- Express
- MongoDB (Mongoose)
- Airtable REST API

## 📋 Prerequisites

Before you begin, ensure you have the following installed:
- Node.js (v16 or higher)
- MongoDB (local or MongoDB Atlas account)
- Airtable account with OAuth integration set up

## 🚀 Getting Started

### 1. Clone the Repository

\`\`\`bash
git clone <repository-url>
cd airtable-form-builder
\`\`\`

### 2. Airtable OAuth Setup

1. Go to [Airtable Developer Hub](https://airtable.com/create/oauth)
2. Create a new OAuth integration
3. Set the redirect URI to: \`http://localhost:5173/callback\` (for development)
4. Note down your **Client ID** and **Client Secret**
5. Add the following scopes:
   - \`data.records:read\`
   - \`data.records:write\`
   - \`schema.bases:read\`

### 3. Backend Setup

\`\`\`bash
cd backend
npm install
\`\`\`

Create a \`.env\` file in the backend directory:

\`\`\`env
# MongoDB Configuration
MONGODB_URI=mongodb://localhost:27017/airtable-form-builder
# For MongoDB Atlas: mongodb+srv://username:password@cluster.mongodb.net/airtable-form-builder

# Server Configuration
PORT=5000
NODE_ENV=development

# Airtable OAuth Configuration
AIRTABLE_CLIENT_ID=your_client_id_here
AIRTABLE_CLIENT_SECRET=your_client_secret_here
AIRTABLE_REDIRECT_URI=http://localhost:5173/callback

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_EXPIRES_IN=7d

# Session Configuration
SESSION_SECRET=your_super_secret_session_key_change_this_in_production

# Frontend URL (for CORS)
FRONTEND_URL=http://localhost:5173

# Airtable Webhook Configuration (set after deployment)
AIRTABLE_WEBHOOK_SECRET=your_webhook_secret_here
\`\`\`

Start the backend server:

\`\`\`bash
npm run dev
\`\`\`

The backend will run on http://localhost:5000

### 4. Frontend Setup

\`\`\`bash
cd frontend
npm install
\`\`\`

Create a \`.env\` file in the frontend directory:

\`\`\`env
VITE_API_URL=http://localhost:5000
\`\`\`

Start the frontend development server:

\`\`\`bash
npm run dev
\`\`\`

The frontend will run on http://localhost:5173 (or 5174 if 5173 is in use)

### 5. Start MongoDB

If using local MongoDB:

\`\`\`bash
mongod
\`\`\`

If using MongoDB Atlas, ensure your connection string is correct in the backend \`.env\` file.

## 📊 Data Model

### User Schema
\`\`\`javascript
{
  airtableUserId: String,
  email: String,
  name: String,
  accessToken: String,
  refreshToken: String,
  tokenExpiresAt: Date,
  createdAt: Date,
  updatedAt: Date
}
\`\`\`

### Form Schema
\`\`\`javascript
{
  owner: ObjectId (ref: User),
  title: String,
  airtableBaseId: String,
  airtableTableId: String,
  questions: [{
    questionKey: String,
    airtableFieldId: String,
    label: String,
    type: String (shortText|longText|singleSelect|multiSelect|attachment),
    required: Boolean,
    options: [String],
    conditionalRules: {
      logic: String (AND|OR),
      conditions: [{
        questionKey: String,
        operator: String (equals|notEquals|contains),
        value: Mixed
      }]
    }
  }],
  createdAt: Date,
  updatedAt: Date
}
\`\`\`

### Response Schema
\`\`\`javascript
{
  formId: ObjectId (ref: Form),
  airtableRecordId: String,
  answers: Object,
  deletedInAirtable: Boolean,
  createdAt: Date,
  updatedAt: Date
}
\`\`\`

## 🎯 Conditional Logic

The conditional logic system allows you to show/hide questions based on previous answers.

### How It Works

Each question can have conditional rules with:
- **Logic Operator**: AND (all conditions must match) or OR (any condition must match)
- **Conditions**: Array of conditions to evaluate

### Condition Structure

\`\`\`javascript
{
  questionKey: "q_0",      // Reference to another question
  operator: "equals",       // equals | notEquals | contains
  value: "Engineer"         // Value to compare against
}
\`\`\`

### Example

Show "GitHub URL" question only if role equals "Engineer":

\`\`\`javascript
{
  logic: "AND",
  conditions: [
    {
      questionKey: "q_role",
      operator: "equals",
      value: "Engineer"
    }
  ]
}
\`\`\`

### Implementation

The \`shouldShowQuestion\` function evaluates visibility:

\`\`\`javascript
function shouldShowQuestion(rules, answersSoFar) {
  if (!rules || !rules.conditions || rules.conditions.length === 0) {
    return true;
  }

  const results = rules.conditions.map(condition => {
    const answer = answersSoFar[condition.questionKey];
    
    if (answer === undefined || answer === null) {
      return false;
    }

    switch (condition.operator) {
      case 'equals':
        return answer === condition.value;
      case 'notEquals':
        return answer !== condition.value;
      case 'contains':
        if (Array.isArray(answer)) {
          return answer.includes(condition.value);
        }
        return String(answer).includes(String(condition.value));
      default:
        return false;
    }
  });

  return rules.logic === 'AND' 
    ? results.every(r => r) 
    : results.some(r => r);
}
\`\`\`

## 🔗 Webhook Configuration

To keep your database synchronized with Airtable changes:

### 1. Deploy Your Backend

Deploy to Render, Railway, or any hosting service with a public HTTPS URL.

### 2. Register Webhook with Airtable

Use the Airtable API to register a webhook:

\`\`\`bash
curl -X POST https://api.airtable.com/v0/bases/{baseId}/webhooks \\
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \\
  -H "Content-Type: application/json" \\
  -d '{
    "notificationUrl": "https://your-backend-url.com/api/webhooks/airtable",
    "specification": {
      "options": {
        "filters": {
          "dataTypes": ["tableData"]
        }
      }
    }
  }'
\`\`\`

### 3. Handle Webhook Events

The webhook endpoint handles:
- **Record Updates**: Updates MongoDB record
- **Record Deletions**: Sets \`deletedInAirtable: true\` (soft delete)

## 📡 API Endpoints

### Authentication
- \`GET /auth/airtable\` - Redirect to Airtable OAuth
- \`GET /auth/callback\` - Handle OAuth callback
- \`GET /auth/me\` - Get current user
- \`POST /auth/logout\` - Logout user

### Airtable Data
- \`GET /api/airtable/bases\` - Get user's bases
- \`GET /api/airtable/bases/:baseId/tables\` - Get tables
- \`GET /api/airtable/bases/:baseId/tables/:tableId/fields\` - Get fields

### Forms
- \`POST /api/forms\` - Create form
- \`GET /api/forms\` - List user's forms
- \`GET /api/forms/:id\` - Get form definition
- \`PUT /api/forms/:id\` - Update form
- \`DELETE /api/forms/:id\` - Delete form

### Responses
- \`POST /api/forms/:formId/submit\` - Submit form response
- \`GET /api/forms/:formId/responses\` - List responses

### Webhooks
- \`POST /api/webhooks/airtable\` - Handle Airtable webhook

## 🚢 Deployment

### Backend (Render/Railway)

1. Create a new web service
2. Connect your GitHub repository
3. Set environment variables from \`.env.example\`
4. Deploy

### Frontend (Vercel/Netlify)

1. Create a new project
2. Connect your GitHub repository
3. Set build command: \`npm run build\`
4. Set output directory: \`dist\`
5. Add environment variable: \`VITE_API_URL=https://your-backend-url.com\`
6. Deploy

### Update OAuth Redirect URI

After deployment, update your Airtable OAuth integration redirect URI to:
\`https://your-frontend-domain.com/callback\`

## 🧪 Testing

### Manual Testing Checklist

- [ ] OAuth login flow
- [ ] Base/table/field selection
- [ ] Form creation with conditional logic
- [ ] Form submission
- [ ] Response viewing
- [ ] Conditional logic evaluation
- [ ] Webhook synchronization

## 📝 Notes

- File uploads (attachment field type) are noted but not fully implemented in this demo
- The app uses JWT for authentication after OAuth
- Tokens are stored securely in MongoDB
- All API calls include proper error handling

## 🤝 Contributing

This is a technical assignment project. For production use, consider:
- Adding comprehensive unit and integration tests
- Implementing file upload functionality
- Adding form analytics
- Implementing role-based access control
- Adding form versioning
- Implementing rate limiting

## 📄 License

MIT

## 👤 Author

Created as part of a MERN Stack technical assessment.
