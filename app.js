// Roboflow API Configuration - Ganoderma
const ROBOFLOW_API_KEY = 'KOIYcp3E5rAFhgSploex';
const ROBOFLOW_API_URL = 'https://serverless.roboflow.com';
const ROBOFLOW_MODEL_ID = 'ganoderma-1/4';

// Palm Tree Leaves Disease API Configuration (Separate)
const PALM_TREE_API_KEY = 'KOIYcp3E5rAFhgSploex';
const PALM_TREE_API_URL = 'https://serverless.roboflow.com';
const PALM_TREE_MODEL_ID = 'palm-tree-leaves-diseases-9yyqo/1';

// Palm Tree Leaves Workflow API Configuration (Separate - Deploy Workflow)
const PALM_TREE_WORKFLOW_API_KEY = 'KOIYcp3E5rAFhgSploex';
const PALM_TREE_WORKFLOW_URL = 'https://serverless.roboflow.com/palmaegis/workflows/detect-and-classify-2';

let selectedFile = null;
let previewImage = null;
let stream = null;
let videoElement = null;

// Helper: convert File to Base64 string
function fileToBase64(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
            resolve(reader.result);
        };
        reader.onerror = () => reject(reader.error);
        reader.readAsDataURL(file);
    });
}

// DOM Elements
const uploadArea = document.getElementById('uploadArea');
const fileInput = document.getElementById('fileInput');
const apiKeyInput = document.getElementById('apiKey');
const detectionTypeSelect = document.getElementById('detectionType');
const detectBtn = document.getElementById('detectBtn');
const cameraBtn = document.getElementById('cameraBtn');
const captureBtn = document.getElementById('captureBtn');
const stopCameraBtn = document.getElementById('stopCameraBtn');
const previewSection = document.getElementById('previewSection');
const previewImageEl = document.getElementById('previewImage');
const cameraSection = document.getElementById('cameraSection');
const cameraVideo = document.getElementById('cameraVideo');
const resultsSection = document.getElementById('resultsSection');
const resultCanvas = document.getElementById('resultCanvas');
const loading = document.getElementById('loading');
const error = document.getElementById('error');
const detectionCount = document.getElementById('detectionCount');
const detectionsList = document.getElementById('detectionsList');

// Set API key (pre-filled)
apiKeyInput.value = ROBOFLOW_API_KEY;

// Upload area click handler
uploadArea.addEventListener('click', () => {
    fileInput.click();
});

// Drag and drop handlers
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
    if (files.length > 0) {
        handleFileSelect(files[0]);
    }
});

// File input change handler
fileInput.addEventListener('change', (e) => {
    if (e.target.files.length > 0) {
        handleFileSelect(e.target.files[0]);
    }
});

// Handle file selection
function handleFileSelect(file) {
    if (!file.type.startsWith('image/')) {
        showError('Please select a valid image file.');
        return;
    }

    selectedFile = file;
    const reader = new FileReader();
    
    reader.onload = (e) => {
        previewImage = new Image();
        previewImage.onload = () => {
            previewImageEl.src = e.target.result;
            previewSection.style.display = 'block';
            resultsSection.style.display = 'none';
            updateDetectButton();
        };
        previewImage.src = e.target.result;
    };
    
    reader.readAsDataURL(file);
}

// Update detect button state
function updateDetectButton() {
    detectBtn.disabled = !selectedFile || !apiKeyInput.value.trim();
}

// Camera button click handler
cameraBtn.addEventListener('click', startCamera);

// Capture button click handler
captureBtn.addEventListener('click', captureFromCamera);

// Stop camera button click handler
stopCameraBtn.addEventListener('click', stopCamera);

// Start camera
async function startCamera() {
    try {
        hideError();
        stream = await navigator.mediaDevices.getUserMedia({ 
            video: { 
                facingMode: 'environment', // Use back camera on mobile
                width: { ideal: 1280 },
                height: { ideal: 720 }
            } 
        });
        
        cameraVideo.srcObject = stream;
        videoElement = cameraVideo;
        cameraSection.style.display = 'block';
        previewSection.style.display = 'none';
        resultsSection.style.display = 'none';
        
        // Show camera controls
        const cameraControls = document.querySelector('.camera-controls');
        if (cameraControls) {
            cameraControls.style.display = 'flex';
        }
        cameraBtn.style.display = 'none';
    } catch (err) {
        showError(`Camera access denied: ${err.message}`);
    }
}

// Stop camera
function stopCamera() {
    if (stream) {
        stream.getTracks().forEach(track => track.stop());
        stream = null;
    }
    if (cameraVideo) {
        cameraVideo.srcObject = null;
    }
    cameraSection.style.display = 'none';
    
    // Hide camera controls
    const cameraControls = document.querySelector('.camera-controls');
    if (cameraControls) {
        cameraControls.style.display = 'none';
    }
    cameraBtn.style.display = 'block';
}

// Capture image from camera
function captureFromCamera() {
    if (!videoElement) return;
    
    const canvas = document.createElement('canvas');
    canvas.width = videoElement.videoWidth;
    canvas.height = videoElement.videoHeight;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(videoElement, 0, 0);
    
    canvas.toBlob((blob) => {
        const file = new File([blob], 'camera-capture.jpg', { type: 'image/jpeg' });
        handleFileSelect(file);
        stopCamera();
    }, 'image/jpeg', 0.95);
}

// Detect button click handler
detectBtn.addEventListener('click', async () => {
    if (!selectedFile || !apiKeyInput.value.trim()) {
        showError('Please select an image and enter your API key.');
        return;
    }

    hideError();
    loading.style.display = 'flex';
    resultsSection.style.display = 'none';

    try {
        const detectionType = detectionTypeSelect.value;
        console.log('Selected detection type:', detectionType);
        
        let results;
        if (detectionType === 'ganoderma') {
            console.log('Using Ganoderma detection');
            results = await detectDisease(selectedFile, apiKeyInput.value.trim());
        } else if (detectionType === 'palm-leaves') {
            console.log('Using Palm Tree Leaves detection');
            // Use regular palm tree model instead of workflow for more reliable results
            results = await detectPalmTreeLeavesDisease(selectedFile, PALM_TREE_API_KEY);
        } else {
            throw new Error('Invalid detection type selected');
        }

        console.log('Raw API results:', results);
        displayResults(results, detectionType);
    } catch (err) {
        showError(`Detection failed: ${err.message}`);
    } finally {
        loading.style.display = 'none';
    }
});

// Detect disease using Roboflow API
async function detectDisease(imageFile, apiKey) {
    const imageBase64 = await fileToBase64(imageFile);

    // Roboflow Serverless Inference API endpoint
    // Format: https://serverless.roboflow.com/{model_id}?api_key={api_key}
    // Model ID format: "workspace/model:version" or "project/version"
    const encodedModelId = encodeURIComponent(ROBOFLOW_MODEL_ID);
    const url = `${ROBOFLOW_API_URL}/${encodedModelId}`;

    try {
        const response = await axios({
            method: 'POST',
            url,
            params: {
                api_key: apiKey,
                confidence: 60,
            },
            data: imageBase64,
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
            },
        });

        return response.data;
    } catch (error) {
        let errorMessage = 'Detection failed.';

        if (error.response) {
            errorMessage = `API Error: ${error.response.status}`;
            const errorData = error.response.data;
            if (errorData && errorData.error) {
                errorMessage += ` - ${errorData.error}`;
            }
        } else if (error.message) {
            errorMessage = error.message;
        }

        throw new Error(errorMessage);
    }
}

// Detect Palm Tree Leaves Disease using Roboflow API (Separate function)
async function detectPalmTreeLeavesDisease(imageFile, apiKey) {
    // Convert image file to base64 string (without data URL prefix)
    const imageDataUrl = await fileToBase64(imageFile);
    // Extract base64 string from data URL (remove "data:image/jpeg;base64," prefix)
    const imageBase64 = imageDataUrl.split(',')[1] || imageDataUrl;

    // Roboflow Serverless Inference API endpoint for palm tree leaves diseases
    const encodedModelId = encodeURIComponent(PALM_TREE_MODEL_ID);
    const url = `${PALM_TREE_API_URL}/${encodedModelId}`;

    try {
        const response = await axios({
            method: 'POST',
            url: url,
            params: {
                api_key: apiKey,
                confidence: 60,
            },
            data: imageBase64,
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
            },
        });

        return response.data;
    } catch (error) {
        let errorMessage = 'Palm tree leaves disease detection failed.';

        if (error.response) {
            errorMessage = `API Error: ${error.response.status}`;
            const errorData = error.response.data;
            if (errorData && errorData.error) {
                errorMessage += ` - ${errorData.error}`;
            }
        } else if (error.message) {
            errorMessage = error.message;
        }

        throw new Error(errorMessage);
    }
}

// Detect Palm Tree Leaves Disease using Workflow API (Separate - Deploy Workflow)
async function detectPalmTreeLeavesWorkflow(imageFile, apiKey) {
    // Convert image file to base64
    const imageBase64 = await fileToBase64(imageFile);
    
    // Remove the data URL prefix if present
    const base64Data = imageBase64.split(',')[1] || imageBase64;

    try {
        const response = await fetch(PALM_TREE_WORKFLOW_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                api_key: apiKey,
                image: base64Data
            })
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const result = await response.json();
        console.log('Workflow API Full Response:', result);
        
        // Handle different response formats
        if (result.predictions) {
            return { predictions: result.predictions };
        } else if (result.detections) {
            return { predictions: result.detections };
        } else if (result.results) {
            return { predictions: result.results };
        } else if (result.outputs) {
            // Extract from workflow outputs
            const outputs = result.outputs;
            for (let key in outputs) {
                if (Array.isArray(outputs[key]) && outputs[key].length > 0) {
                    const firstItem = outputs[key][0];
                    if (firstItem && (firstItem.class || firstItem.class_name)) {
                        return { predictions: outputs[key] };
                    }
                }
            }
            return { predictions: [] };
        }
        
        return { predictions: [] };
    } catch (error) {
        console.error('Workflow detection error:', error);
        throw new Error(`Palm tree leaves workflow detection failed: ${error.message}`);
    }
}

// Display detection results
function displayResults(results, detectionType = 'ganoderma') {
    resultsSection.style.display = 'block';
    
    // Log results for debugging
    console.log('Display Results - Detection Type:', detectionType);
    console.log('Display Results - Raw response:', results);
    
    // Handle different response formats (including workflow responses)
    let predictions = [];
    if (results.predictions) {
        predictions = results.predictions;
    } else if (Array.isArray(results)) {
        predictions = results;
    } else if (results.detections) {
        predictions = results.detections;
    } else if (results.results && Array.isArray(results.results)) {
        predictions = results.results;
    } else if (results.data && Array.isArray(results.data)) {
        predictions = results.data;
    } else if (results.output && Array.isArray(results.output)) {
        predictions = results.output;
    } else if (typeof results === 'object') {
        // Try to find any array property that might contain predictions
        for (let key in results) {
            if (Array.isArray(results[key]) && results[key].length > 0) {
                // Check if it looks like predictions (has class, confidence, etc.)
                const firstItem = results[key][0];
                if (firstItem && (firstItem.class || firstItem.class_name || firstItem.confidence || firstItem.bbox)) {
                    predictions = results[key];
                    break;
                }
            }
        }
    }
    
    console.log('Extracted predictions:', predictions);
    
    // Draw image with bounding boxes
    const ctx = resultCanvas.getContext('2d');
    const img = new Image();
    
    img.onload = () => {
        // Set canvas size
        resultCanvas.width = img.width;
        resultCanvas.height = img.height;
        
        // Draw image
        ctx.drawImage(img, 0, 0);
        
        // Draw bounding boxes and labels
        if (predictions && predictions.length > 0) {
            predictions.forEach((prediction, index) => {
                // Handle different prediction formats
                const x = prediction.x || prediction.x_center || (prediction.bbox && prediction.bbox.x) || 0;
                const y = prediction.y || prediction.y_center || (prediction.bbox && prediction.bbox.y) || 0;
                const width = prediction.width || (prediction.bbox && prediction.bbox.width) || 0;
                const height = prediction.height || (prediction.bbox && prediction.bbox.height) || 0;
                const confidence = prediction.confidence || prediction.conf || 0;
                const defaultClass = detectionType === 'palm-leaves' ? 'Palm Disease' : 'Ganoderma';
                const className = prediction.class || prediction.class_name || prediction.name || defaultClass;
                
                // Calculate bounding box coordinates
                const x1 = x - width/2;
                const y1 = y - height/2;
                
                // Draw bounding box
                ctx.strokeStyle = '#667eea';
                ctx.lineWidth = 3;
                ctx.strokeRect(x1, y1, width, height);
                
                // Draw label background
                const labelText = `${className} (${(confidence * 100).toFixed(1)}%)`;
                ctx.font = 'bold 16px Arial';
                const textMetrics = ctx.measureText(labelText);
                const labelWidth = textMetrics.width + 10;
                const labelHeight = 20;
                
                ctx.fillStyle = '#667eea';
                ctx.fillRect(x1, y1 - labelHeight, labelWidth, labelHeight);
                
                // Draw label text
                ctx.fillStyle = 'white';
                ctx.fillText(labelText, x1 + 5, y1 - 5);
            });
        }
    };
    
    img.src = previewImage.src;
    
    // Display detection count and list
    const count = predictions ? predictions.length : 0;
    detectionCount.textContent = count > 0 
        ? `Found ${count} detection${count > 1 ? 's' : ''}` 
        : 'No detections found';
    
    // Display detection details
    detectionsList.innerHTML = '';
    if (predictions && predictions.length > 0) {
        predictions.forEach((prediction, index) => {
            const x = prediction.x || prediction.x_center || (prediction.bbox && prediction.bbox.x) || 0;
            const y = prediction.y || prediction.y_center || (prediction.bbox && prediction.bbox.y) || 0;
            const width = prediction.width || (prediction.bbox && prediction.bbox.width) || 0;
            const height = prediction.height || (prediction.bbox && prediction.bbox.height) || 0;
            const confidence = prediction.confidence || prediction.conf || 0;
            const className = prediction.class || prediction.class_name || prediction.name || (detectionType === 'palm-leaves' ? 'Palm Disease' : 'Ganoderma');
            
            const item = document.createElement('div');
            item.className = 'detection-item';
            item.innerHTML = `
                <strong>Detection ${index + 1}: ${className}</strong>
                <div class="confidence">Confidence: ${(confidence * 100).toFixed(2)}%</div>
                <div class="confidence">Location: (${Math.round(x)}, ${Math.round(y)})</div>
                <div class="confidence">Size: ${Math.round(width)} × ${Math.round(height)}</div>
            `;
            detectionsList.appendChild(item);
        });
    } else {
        const item = document.createElement('div');
        item.className = 'detection-item';
        const noDetectionMessage = detectionType === 'palm-leaves' 
            ? '<strong>No palm tree leaf diseases detected in this image.</strong>'
            : '<strong>No Ganoderma fungus detected in this image.</strong>';
        item.innerHTML = noDetectionMessage;
        detectionsList.appendChild(item);
    }
}

// Show error message
function showError(message) {
    error.textContent = message;
    error.style.display = 'flex';
}

// Hide error message
function hideError() {
    error.style.display = 'none';
}

// Initialize
updateDetectButton();