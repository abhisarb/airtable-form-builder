// Quick diagnostic script to check environment variables
import dotenv from 'dotenv';
dotenv.config();

console.log('\n🔍 Environment Variables Check\n');
console.log('================================');

const checks = [
    { name: 'AIRTABLE_CLIENT_ID', value: process.env.AIRTABLE_CLIENT_ID },
    { name: 'AIRTABLE_CLIENT_SECRET', value: process.env.AIRTABLE_CLIENT_SECRET },
    { name: 'AIRTABLE_REDIRECT_URI', value: process.env.AIRTABLE_REDIRECT_URI },
    { name: 'JWT_SECRET', value: process.env.JWT_SECRET },
    { name: 'MONGODB_URI', value: process.env.MONGODB_URI },
];

checks.forEach(check => {
    const status = check.value && check.value !== `your_${check.name.toLowerCase()}_here` && !check.value.includes('your_') ? '✅' : '❌';
    const displayValue = check.value
        ? (check.name.includes('SECRET') ? '***' + check.value.slice(-4) : check.value)
        : 'NOT SET';

    console.log(`${status} ${check.name}: ${displayValue}`);
});

console.log('\n================================');
console.log('\n📝 Notes:');
console.log('- AIRTABLE_REDIRECT_URI should be: http://localhost:5173/callback');
console.log('- Make sure your Airtable OAuth integration has the SAME redirect URI');
console.log('- Client ID should start with "pat" or similar');
console.log('\n');
