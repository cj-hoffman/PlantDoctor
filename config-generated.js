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

const API_URL = " https://api.openai.com/v1/chat/completions\;

// Make available globally
if (typeof window !== \undefined\) {
 window.getApiKey = getApiKey;
 window.API_URL = API_URL;
}
