// OpenAI API configuration is now loaded from config.js
// Use getApiKey() function to access the API key securely

// DOM elements
const uploadArea = document.getElementById('uploadArea');
const imageInput = document.getElementById('imageInput');
const cameraInput = document.getElementById('cameraInput');
const imagePreview = document.getElementById('imagePreview');
const previewImg = document.getElementById('previewImg');
const actionSection = document.getElementById('actionSection');
const analyzeBtn = document.getElementById('analyzeBtn');
const quickDetailsBtn = document.getElementById('quickDetailsBtn');
const detailedInfoBtn = document.getElementById('detailedInfoBtn');
const quickInfoSection = document.getElementById('quickInfoSection');
const detailedInfoSection = document.getElementById('detailedInfoSection');
const resultsSection = document.getElementById('resultsSection');
const loading = document.getElementById('loading');
const diagnosisResults = document.getElementById('diagnosisResults');
const resultContent = document.getElementById('resultContent');
const confidenceScore = document.getElementById('confidenceScore');

// Global variables
let selectedImage = null;
let cameraStream = null;
let currentCamera = 'environment'; // 'environment' for back camera, 'user' for front camera

// Initialize app
document.addEventListener('DOMContentLoaded', function() {
    setupImageUpload();
    
    // Check API key configuration
    const apiKey = getApiKey();
    if (apiKey) {
        console.log('✅ API Key loaded successfully');
        console.log('🔑 Key starts with:', apiKey.substring(0, 10) + '...');
    } else {
        console.warn('⚠️ API Key not found. Please set your OpenAI API key.');
        console.log('💡 To set API key: setApiKey("your-openai-api-key-here")');
        console.log('💡 Or run: node setup-dev.js to regenerate config from .env');
    }
    
    // Cleanup camera when page unloads
    window.addEventListener('beforeunload', function() {
        if (cameraStream) {
            cameraStream.getTracks().forEach(track => track.stop());
        }
    });
});

// Helper function to manually set API key in browser
window.testApiKey = function() {
    const apiKey = getApiKey();
    if (apiKey) {
        console.log('✅ API Key is configured');
        console.log('🔑 Key length:', apiKey.length);
        console.log('🔑 Starts with:', apiKey.substring(0, 10) + '...');
        return true;
    } else {
        console.log('❌ API Key is missing');
        console.log('💡 Run: setApiKey("your-key-here")');
        return false;
    }
};

// Image upload functionality
function setupImageUpload() {
    // Click to upload (gallery)
    uploadArea.addEventListener('click', () => {
        imageInput.click();
    });

    // File selection for gallery
    imageInput.addEventListener('change', handleImageSelect);
    
    // File selection for camera
    cameraInput.addEventListener('change', handleCameraSelect);

    // Drag and drop
    uploadArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadArea.classList.add('dragover');
    });

    uploadArea.addEventListener('dragleave', () => {
        uploadArea.classList.remove('dragover');
    });

    uploadArea.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadArea.classList.remove('dragover');
        
        const files = e.dataTransfer.files;
        if (files.length > 0 && files[0].type.startsWith('image/')) {
            handleImageFile(files[0]);
        }
    });
}

// Open camera function
function openCamera() {
    const modal = document.getElementById('cameraModal');
    const video = document.getElementById('cameraVideo');
    
    // Show the modal
    modal.style.display = 'flex';
    
    // Start camera stream
    startCameraStream();
}

// Start camera stream
function startCameraStream() {
    const video = document.getElementById('cameraVideo');
    
    // Stop any existing stream
    if (cameraStream) {
        cameraStream.getTracks().forEach(track => track.stop());
    }
    
    // Request camera access
    navigator.mediaDevices.getUserMedia({ 
        video: { 
            facingMode: currentCamera,
            width: { ideal: 1280 },
            height: { ideal: 720 }
        } 
    })
    .then(function(stream) {
        cameraStream = stream;
        video.srcObject = stream;
        console.log('✅ Camera started successfully');
    })
    .catch(function(error) {
        console.error('❌ Camera access denied:', error);
        showNotification('Camera access denied. Please allow camera permissions.', 'error');
        closeCamera();
    });
}

// Close camera modal
function closeCamera() {
    const modal = document.getElementById('cameraModal');
    const video = document.getElementById('cameraVideo');
    
    // Stop camera stream
    if (cameraStream) {
        cameraStream.getTracks().forEach(track => track.stop());
        cameraStream = null;
    }
    
    // Hide modal
    modal.style.display = 'none';
    video.srcObject = null;
}

// Capture photo from camera
function capturePhoto() {
    const video = document.getElementById('cameraVideo');
    const canvas = document.getElementById('cameraCanvas');
    const context = canvas.getContext('2d');
    
    // Set canvas dimensions to match video
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    
    // Draw current video frame to canvas
    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    
    // Convert canvas to blob
    canvas.toBlob(function(blob) {
        // Create a file from the blob
        const file = new File([blob], 'camera-photo.jpg', { type: 'image/jpeg' });
        
        // Close camera modal
        closeCamera();
        
        // Handle the captured photo
        handleImageFile(file);
    }, 'image/jpeg', 0.9);
}

// Switch between front and back camera
function switchCamera() {
    // Toggle camera
    currentCamera = currentCamera === 'environment' ? 'user' : 'environment';
    
    // Restart camera with new facing mode
    startCameraStream();
    
    console.log('📸 Switched to', currentCamera === 'environment' ? 'back' : 'front', 'camera');
}

function handleImageSelect(e) {
    const file = e.target.files[0];
    if (file && file.type.startsWith('image/')) {
        handleImageFile(file);
    }
}

function handleCameraSelect(e) {
    const file = e.target.files[0];
    if (file && file.type.startsWith('image/')) {
        handleImageFile(file);
    }
}

function handleImageFile(file) {
    console.log('📁 Processing image file:', file.name, 'Size:', file.size, 'Type:', file.type);
    
    // Validate file type
    if (!file.type.startsWith('image/')) {
        showNotification('Please upload an image file', 'error');
        return;
    }
    
    // Validate file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
        showNotification('Image size must be less than 10MB', 'error');
        return;
    }
    
    // Validate file size (minimum 1KB)
    if (file.size < 1024) {
        showNotification('Image seems too small, please select a valid plant photo', 'error');
        return;
    }

    selectedImage = file;
    console.log('✅ Image file validated and selected');
    
    // Create preview
    const reader = new FileReader();
    reader.onload = function(e) {
        previewImg.src = e.target.result;
        uploadArea.style.display = 'none';
        imagePreview.style.display = 'block';
        actionSection.style.display = 'flex';
        
        console.log('🖼️ Image preview created');
        
        // Scroll to action section
        setTimeout(() => {
            actionSection.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 300);
    };
    reader.onerror = function(error) {
        console.error('❌ Error reading file:', error);
        showNotification('Error reading image file', 'error');
    };
    reader.readAsDataURL(file);
}

function removeImage() {
    selectedImage = null;
    imageInput.value = '';
    cameraInput.value = '';
    uploadArea.style.display = 'block';
    imagePreview.style.display = 'none';
    previewImg.src = '';
    actionSection.style.display = 'none';
    quickInfoSection.style.display = 'none';
    detailedInfoSection.style.display = 'none';
    resultsSection.style.display = 'none';
    
    // Reset button states
    quickDetailsBtn.classList.remove('active');
    detailedInfoBtn.classList.remove('active');
    quickDetailsBtn.innerHTML = '<i class="fas fa-sliders-h"></i> Add Quick Details';
    detailedInfoBtn.innerHTML = '<i class="fas fa-clipboard-list"></i> Add Detailed Information';
}

// Toggle quick details section
function toggleQuickDetails() {
    if (quickInfoSection.style.display === 'none') {
        quickInfoSection.style.display = 'block';
        quickDetailsBtn.classList.add('active');
        quickDetailsBtn.innerHTML = '<i class="fas fa-times"></i> Hide Quick Details';
        
        // Close detailed info if open
        if (detailedInfoSection.style.display === 'block') {
            detailedInfoSection.style.display = 'none';
            detailedInfoBtn.classList.remove('active');
            detailedInfoBtn.innerHTML = '<i class="fas fa-clipboard-list"></i> Add Detailed Information';
        }
        
        // Scroll to quick info
        setTimeout(() => {
            quickInfoSection.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 300);
    } else {
        quickInfoSection.style.display = 'none';
        quickDetailsBtn.classList.remove('active');
        quickDetailsBtn.innerHTML = '<i class="fas fa-sliders-h"></i> Add Quick Details';
    }
}

// Toggle detailed info section
function toggleDetailedInfo() {
    if (detailedInfoSection.style.display === 'none') {
        detailedInfoSection.style.display = 'block';
        detailedInfoBtn.classList.add('active');
        detailedInfoBtn.innerHTML = '<i class="fas fa-times"></i> Hide Detailed Information';
        
        // Close quick details if open
        if (quickInfoSection.style.display === 'block') {
            quickInfoSection.style.display = 'none';
            quickDetailsBtn.classList.remove('active');
            quickDetailsBtn.innerHTML = '<i class="fas fa-sliders-h"></i> Add Quick Details';
        }
        
        // Scroll to detailed info
        setTimeout(() => {
            detailedInfoSection.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 300);
    } else {
        detailedInfoSection.style.display = 'none';
        detailedInfoBtn.classList.remove('active');
        detailedInfoBtn.innerHTML = '<i class="fas fa-clipboard-list"></i> Add Detailed Information';
    }
}

// Analyze plant function
async function analyzePlant() {
    if (!selectedImage) {
        showNotification('Please upload a plant photo first', 'error');
        return;
    }

    await submitForDiagnosis();
}

async function submitForDiagnosis() {
    // Show loading state
    analyzeBtn.disabled = true;
    analyzeBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Analyzing...';
    resultsSection.style.display = 'block';
    loading.style.display = 'block';
    diagnosisResults.style.display = 'none';

    try {
        console.log('🌿 Starting plant diagnosis...');
        
        // Check if we have an image
        if (!selectedImage) {
            throw new Error('No image selected');
        }
        
        console.log('📸 Image selected:', selectedImage.name);
        
        // Get all form data from both sections (handle duplicate IDs)
        const plantType = document.getElementById('plantType').value || 'Unknown plant';
        const problemType = document.getElementById('problemType').value || 'General health issue';
        
        // Quick info fields
        const quickPlantAge = document.querySelector('#quickInfoSection #plantAge')?.value || 'Unknown';
        const recentActivity = document.getElementById('recentActivity').value || 'No recent activity';
        const rainExposure = document.getElementById('rainExposure').value || 'Unknown rain exposure';
        const sunlightHours = document.getElementById('sunlightHours').value || 'Unknown sunlight hours';
        
        // Detailed info fields
        const detailedPlantAge = document.getElementById('detailedPlantAge')?.value || quickPlantAge;
        const soilType = document.getElementById('soilType').value || 'Unknown';
        const wateringFrequency = document.getElementById('wateringFrequency').value || 'Unknown';
        const sunlight = document.getElementById('sunlight').value || 'Unknown';
        const location = document.getElementById('location').value || 'Unknown';
        const problemDescription = document.getElementById('problemDescription').value || 'No detailed description provided';
        const additionalInfo = document.getElementById('additionalInfo').value || 'No additional information provided';

        // Use the appropriate plant age (prefer detailed if available)
        const plantAge = detailedPlantAge !== 'Unknown' ? detailedPlantAge : quickPlantAge;

        console.log('📋 Plant data collected:', { plantType, problemType, plantAge });

        // Convert image to base64
        console.log('🔄 Converting image to base64...');
        const imageBase64 = await fileToBase64(selectedImage);
        console.log('✅ Image converted, size:', imageBase64.length);

        // Create comprehensive plant data object
        const plantData = {
            plantType,
            problemType,
            plantAge,
            recentActivity,
            rainExposure,
            sunlightHours,
            soilType,
            wateringFrequency,
            sunlight,
            location,
            problemDescription,
            additionalInfo
        };

        // Create prompt for OpenAI
        console.log('🤖 Creating AI prompt...');
        const prompt = createVisionPrompt(plantData, imageBase64);

        // Call OpenAI API
        console.log('📡 Calling OpenAI API...');
        const response = await callOpenAI(prompt);
        console.log('✅ API response received');

        // Display results
        displayResults(response);

    } catch (error) {
        console.error('❌ Error in diagnosis:', error);
        console.error('❌ Error stack:', error.stack);
        
        // Show detailed error to user
        const errorMessage = error.message || 'Unknown error occurred';
        showError(`Diagnosis failed: ${errorMessage}. Please check your internet connection and API key.`);
        
    } finally {
        // Reset button state
        analyzeBtn.disabled = false;
        analyzeBtn.innerHTML = '<i class="fas fa-search"></i> Analyze Plant Health';
        loading.style.display = 'none';
    }
}

function fileToBase64(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result);
        reader.onerror = error => reject(error);
    });
}

function createVisionPrompt(plantData, imageBase64) {
    return {
        model: "gpt-4o",
        messages: [
            {
                role: "system",
                content: "You are an expert plant pathologist and horticulturist with advanced visual analysis capabilities. Analyze the plant image focusing on visual symptoms and patterns. Provide accurate diagnosis based primarily on what you can see in the photo, but use the provided plant information as additional context to enhance accuracy."
            },
            {
                role: "user",
                content: [
                    {
                        type: "text",
                        text: `Please analyze this plant photo and provide a comprehensive diagnosis:

Plant Information:
- Type: ${plantData.plantType}
- Age: ${plantData.plantAge}
- Recent Activity: ${plantData.recentActivity}
- Rain Exposure: ${plantData.rainExposure}
- Daily Sunlight Hours: ${plantData.sunlightHours}
- Reported Issue: ${plantData.problemType}
- Soil Type: ${plantData.soilType}
- Watering Frequency: ${plantData.wateringFrequency}
- Sunlight Exposure: ${plantData.sunlight}
- Location: ${plantData.location}
- Detailed Problem Description: ${plantData.problemDescription}
- Additional Care Information: ${plantData.additionalInfo}

Focus your analysis on visual symptoms you can observe in the image. Look for:
- Leaf discoloration patterns
- Spot or lesion characteristics
- Growth abnormalities
- Pest evidence
- Environmental stress indicators
- Structural issues
- Soil condition indicators
- Water-related issues
- Sunlight damage patterns

Provide a comprehensive diagnosis with:
1. **Visual Analysis**: What specific symptoms do you observe in the photo?
2. **Primary Diagnosis**: Most likely condition based on visual evidence and plant information
3. **Confidence Level**: How confident are you in this diagnosis? (High/Medium/Low)
4. **Root Causes**: What's causing these symptoms considering the plant's care conditions and recent activity?
5. **Immediate Actions**: What should be done right now?
6. **Treatment Plan**: Step-by-step recovery process
7. **Prevention**: How to avoid this in the future
8. **Care Adjustments**: Specific recommendations based on the provided care information, rain exposure, and sunlight patterns

Be specific and actionable. Prioritize visual evidence but use the contextual information to provide more accurate and personalized advice.`
                    },
                    {
                        type: "image_url",
                        image_url: {
                            url: imageBase64
                        }
                    }
                ]
            }
        ],
        max_tokens: 1500,
        temperature: 0.3
    };
}

async function callOpenAI(prompt) {
    const apiKey = getApiKey();
    
    if (!apiKey) {
        throw new Error('API Key not configured. Please set your OpenAI API key using setApiKey("your-key") or check your .env file.');
    }
    
    console.log('🌿 Making API call to OpenAI...');
    console.log('📊 Model:', prompt.model);
    console.log('🔑 API Key present:', apiKey ? 'Yes' : 'No');
    
    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiKey}`
            },
            body: JSON.stringify(prompt)
        });

        console.log('📡 Response status:', response.status);

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            console.error('❌ API Error:', errorData);
            throw new Error(`API request failed: ${response.status} - ${errorData.error?.message || 'Unknown error'}`);
        }

        const data = await response.json();
        console.log('✅ API Response received');
        return data.choices[0].message.content;
        
    } catch (error) {
        console.error('❌ Error in API call:', error);
        throw error;
    }
}

function displayResults(response) {
    // Parse and format the response
    const formattedResponse = formatAIResponse(response);
    
    resultContent.innerHTML = formattedResponse;
    diagnosisResults.style.display = 'block';
    
    // Update confidence score based on AI response
    updateConfidenceScore(response);
    
    // Scroll to results
    setTimeout(() => {
        resultsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 300);
}

function updateConfidenceScore(response) {
    // Extract confidence from response or use default
    const confidenceMatch = response.match(/confidence.*?(high|medium|low)/i);
    let confidence = '95%'; // default
    
    if (confidenceMatch) {
        const level = confidenceMatch[1].toLowerCase();
        confidence = level === 'high' ? '92-98%' : level === 'medium' ? '75-90%' : '60-75%';
    }
    
    const scoreValue = confidenceScore.querySelector('.score-value');
    if (scoreValue) {
        scoreValue.textContent = confidence;
    }
}

function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <i class="fas fa-${type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
        <span>${message}</span>
    `;
    
    // Add styles
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === 'error' ? 'var(--danger-color)' : 'var(--primary-color)'};
        color: white;
        padding: 15px 20px;
        border-radius: 8px;
        box-shadow: var(--shadow-lg);
        z-index: 1000;
        display: flex;
        align-items: center;
        gap: 10px;
        animation: slideInRight 0.3s ease;
    `;
    
    document.body.appendChild(notification);
    
    // Remove after 3 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 3000);
}

function formatAIResponse(response) {
    // Split response into sections and format with HTML
    let html = '';
    
    // Add confidence indicator if found
    const confidenceMatch = response.match(/confidence.*?(high|medium|low)/i);
    if (confidenceMatch) {
        const confidence = confidenceMatch[1].toLowerCase();
        html += `<div class="diagnosis-item severity-${confidence === 'high' ? 'low' : confidence === 'medium' ? 'medium' : 'high'}">
                    <h3><i class="fas fa-eye"></i> Visual Analysis Confidence: ${confidence.charAt(0).toUpperCase() + confidence.slice(1)}</h3>
                 </div>`;
    }
    
    // Split by numbered sections or bold headers
    const sections = response.split(/\d+\.\s*\*\*|^\*\*|\n\*\*/gm);
    
    sections.forEach(section => {
        if (section.trim()) {
            const cleanSection = section.replace(/\*\*/g, '').trim();
            
            // Extract title and content
            const lines = cleanSection.split('\n');
            const title = lines[0].replace(':', '');
            const content = lines.slice(1).join('\n').trim();
            
            if (title && content) {
                // Choose appropriate icon
                let icon = 'fa-info-circle';
                let severity = '';
                
                if (title.toLowerCase().includes('visual') || title.toLowerCase().includes('analysis')) {
                    icon = 'fa-eye';
                    severity = 'severity-low';
                }
                else if (title.toLowerCase().includes('diagnosis')) icon = 'fa-stethoscope';
                else if (title.toLowerCase().includes('cause')) icon = 'fa-search';
                else if (title.toLowerCase().includes('action') || title.toLowerCase().includes('immediate')) {
                    icon = 'fa-exclamation-triangle';
                    severity = 'severity-medium';
                }
                else if (title.toLowerCase().includes('treatment') || title.toLowerCase().includes('solution')) icon = 'fa-wrench';
                else if (title.toLowerCase().includes('prevention') || title.toLowerCase().includes('care')) icon = 'fa-heart';
                else if (title.toLowerCase().includes('tip')) icon = 'fa-lightbulb';
                
                html += `
                    <div class="diagnosis-item ${severity}">
                        <h3><i class="fas ${icon}"></i> ${title}</h3>
                        <div class="diagnosis-content">
                            ${formatContent(content)}
                        </div>
                    </div>
                `;
            }
        }
    });
    
    return html || `<div class="diagnosis-item"><p>${response}</p></div>`;
}

function formatContent(content) {
    // Convert bullet points to HTML list
    if (content.includes('-') || content.includes('•')) {
        const items = content.split(/[-•]\s*/).filter(item => item.trim());
        if (items.length > 1) {
            return '<ul>' + items.map(item => `<li>${item.trim()}</li>`).join('') + '</ul>';
        }
    }
    
    // Convert paragraphs
    return content.split('\n\n').map(para => `<p>${para.trim()}</p>`).join('');
}

function showError(message) {
    resultContent.innerHTML = `
        <div class="diagnosis-item severity-high">
            <h3><i class="fas fa-exclamation-circle"></i> Error</h3>
            <p>${message}</p>
        </div>
    `;
    diagnosisResults.style.display = 'block';
}
