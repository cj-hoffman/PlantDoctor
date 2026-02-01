// Simple API test script
// Run this in browser console to test API connection

async function testPlantDoctorAPI() {
    console.log('🧪 Testing Plant Doctor API...');
    
    // Check API key
    const apiKey = getApiKey();
    if (!apiKey) {
        console.error('❌ No API key found. Run: setApiKey("your-key")');
        return false;
    }
    
    console.log('✅ API key found');
    
    // Test API call with minimal data
    const testPrompt = {
        model: "gpt-4o",
        messages: [
            {
                role: "user",
                content: "Test message - please respond with 'API working'"
            }
        ],
        max_tokens: 10
    };
    
    try {
        const response = await fetch('https://api.openai.com/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiKey}`
            },
            body: JSON.stringify(testPrompt)
        });
        
        if (response.ok) {
            const data = await response.json();
            console.log('✅ API Test Successful!');
            console.log('📝 Response:', data.choices[0].message.content);
            return true;
        } else {
            const error = await response.json();
            console.error('❌ API Test Failed:', error);
            return false;
        }
    } catch (error) {
        console.error('❌ API Test Error:', error);
        return false;
    }
}

// Auto-run test
console.log('🌿 Plant Doctor API Test');
console.log('Run testPlantDoctorAPI() to test API connection');
