// Development setup script
// This script loads the API key from .env file for development

const fs = require('fs');
const path = require('path');

// Read .env file
const envPath = path.join(__dirname, '.env');
if (fs.existsSync(envPath)) {
    const envContent = fs.readFileSync(envPath, 'utf8');
    const match = envContent.match(/OPENAI_API_KEY=(.+)/);
    
    if (match && match[1]) {
        const apiKey = match[1].trim();
        
        // Create a temporary config file with the API key for browser usage
        const configContent = `
// Auto-generated from .env file - contains API key for browser development
const API_KEY = '${apiKey}';
const API_URL = 'https://api.openai.com/v1/chat/completions';

// Make available globally
if (typeof window !== 'undefined') {
    window.API_KEY = API_KEY;
    window.API_URL = API_URL;
}

// Also provide get function
function getApiKey() {
    return API_KEY;
}

if (typeof window !== 'undefined') {
    window.getApiKey = getApiKey;
}
`;
        
        fs.writeFileSync(path.join(__dirname, 'config-generated.js'), configContent);
        console.log('✅ API key loaded from .env file');
        console.log('📁 Generated config-generated.js');
    } else {
        console.log('❌ OPENAI_API_KEY not found in .env file');
    }
} else {
    console.log('❌ .env file not found');
}
