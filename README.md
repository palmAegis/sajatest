# Ganoderma Plant Disease Detection Interface

A modern web interface for detecting Ganoderma fungus on plants using the Roboflow API.

## Features

- 🖼️ **Image Upload**: Drag and drop or click to upload images
- 🔍 **Real-time Detection**: Uses Roboflow Inference API for disease detection
- 📊 **Visual Results**: Displays bounding boxes and confidence scores
- 🎨 **Modern UI**: Beautiful, responsive design
- 💾 **API Key Storage**: Saves your API key locally for convenience

## Setup Instructions

1. **Open the Interface**:
   - Simply open `index.html` in a modern web browser
   - Or use a local web server:
     ```bash
     # Using Python
     python -m http.server 8000
     
     # Using Node.js
     npx http-server
     ```

2. **Use the Interface**:
   - The API key is pre-configured and ready to use
   - **Upload Image**: Drag & drop or click to select an image file
   - **Use Camera**: Click "📷 Use Camera" to capture a photo from your device camera
   - Click "Detect Disease" to analyze the image
   - View results with bounding boxes and detection details

## Dataset Information

- **Dataset**: Ganoderma - v13 Non-Aug Original-Res 2
- **Source**: [Roboflow Universe](https://universe.roboflow.com/fazrigading/ganoderma-jnjl9)
- **Format**: COCO
- **Images**: 355 total (train/valid/test splits)
- **License**: CC BY 4.0

## Technical Details

- **API Endpoint**: Roboflow Serverless Inference API
- **API URL**: `https://serverless.roboflow.com`
- **Model ID**: `ganoderma-1/4`
- **API Key**: Pre-configured

## Browser Compatibility

Works best with modern browsers that support:
- ES6+ JavaScript
- Canvas API
- Fetch API
- FileReader API

## Features

- ✅ **Pre-configured API**: Ready to use with built-in API key
- 📷 **Camera Support**: Capture photos directly from your device
- 🖼️ **Image Upload**: Drag & drop or file selection
- 📊 **Visual Results**: Bounding boxes with confidence scores
- 📱 **Mobile Friendly**: Works on desktop and mobile devices

## Notes

- Images are processed locally before being sent to the API
- Camera access requires user permission
- No data is stored on any server except during API calls
- Works best with HTTPS (required for camera access on most browsers)

