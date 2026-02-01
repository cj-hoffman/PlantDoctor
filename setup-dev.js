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
        
        // Create a temporary config file that references environment variables
        const configContent = `
// Auto-generated from .env file - API key should be loaded from environment
// This file should only contain environment variable loading, not hardcoded keys

// Load API key from environment variables
let API_KEY = '';

// Function to get API key from .env or environment
function getApiKey() {
    // In browser, this should be set by the main config.js
    if (typeof window !== 'undefined' && window.getApiKey) {
        return window.getApiKey();
    }
    return API_KEY;
}

const API_URL = 'https://api.openai.com/v1/chat/completions';

// Make available globally
if (typeof window !== 'undefined') {
    window.getApiKey = getApiKey;
    window.API_URL = API_URL;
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
