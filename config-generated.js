
// Auto-generated from .env file - contains API key for browser development
const API_KEY = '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';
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
