// Environment configuration for Plant Doctor
// This file handles API key loading securely

let API_KEY = '';

// Function to load API key from environment
async function initializeApiKey() {
    // Check if API key is already loaded
    if (API_KEY) return;
    
    // Method 1: Try to get from environment variables (in Node.js environment)
    if (typeof process !== 'undefined' && process.env) {
        API_KEY = process.env.OPENAI_API_KEY || '';
        return;
    }
    
    // Method 2: For browser development - prompt user to set API key
    if (typeof window !== 'undefined') {
        // Check if API key is stored in sessionStorage
        const storedKey = sessionStorage.getItem('OPENAI_API_KEY');
        if (storedKey) {
            API_KEY = storedKey;
            return;
        }
        
        // If no key found, show a setup message
        console.log('🌿 Plant Doctor: API Key Setup Required');
        console.log('Please set your OpenAI API key by calling:');
        console.log('setApiKey("your-api-key-here")');
        console.log('Or add it to your .env file: OPENAI_API_KEY=your-key');
    }
}

// Function to set API key (for development)
function setApiKey(key) {
    API_KEY = key;
    if (typeof window !== 'undefined') {
        sessionStorage.setItem('OPENAI_API_KEY', key);
        console.log('✅ API Key set successfully');
    }
}

// Function to get API key
function getApiKey() {
    return API_KEY;
}

// Initialize on load
initializeApiKey();

// Export for use in other scripts
if (typeof window !== 'undefined') {
    window.setApiKey = setApiKey;
    window.getApiKey = getApiKey;
}

const API_URL = 'https://api.openai.com/v1/chat/completions';
