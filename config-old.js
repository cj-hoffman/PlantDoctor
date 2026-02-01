// Load environment variables
let API_KEY;

// For development: Load from .env file (this would typically be done by a build tool)
// Since we're running directly in the browser, we need to handle this differently
async function loadApiKey() {
    try {
        // Try to fetch from a simple config endpoint or use environment-specific approach
        // For now, we'll use a development-friendly approach
        const response = await fetch('./.env');
        if (response.ok) {
            const envText = await response.text();
            const match = envText.match(/OPENAI_API_KEY=(.+)/);
            if (match && match[1]) {
                API_KEY = match[1].trim();
                return;
            }
        }
    } catch (error) {
        console.log('Could not load .env file, using fallback');
    }
    
    // Fallback for development - in production, this should be handled by a backend
    console.warn('API Key not found in .env - Please set up proper environment variables');
    API_KEY = '';
}

// Initialize API key
loadApiKey();

const API_URL = 'https://api.openai.com/v1/chat/completions';
