const mongoose = require('mongoose');

const RecognitionSchema = new mongoose.Schema({
    imagePath: {
        type: String,
        required: true,
    },
    originalName: {
        type: String,
        required: true,
    },
    detectedText: {
        type: String,
        required: true,
    },
    translatedText: {
        type: String,
        required: true,
    },
    targetLanguage: {
        type: String,
        required: true,
    },
    confidence: {
        type: Number,
        default: 0,
    },
    predictionLevel: {
        type: String,
        enum: ['High', 'Medium', 'Low', 'Unknown'],
        default: 'Unknown',
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
});

module.exports = mongoose.model('Recognition', RecognitionSchema);
