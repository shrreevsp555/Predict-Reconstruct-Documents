const mongoose = require('mongoose');

const ImagePairSchema = new mongoose.Schema({
    image1: {
        type: String,
        required: true,
    },
    originalName1: {
        type: String,
        required: true,
    },
    image2: {
        type: String,
        required: true,
    },
    originalName2: {
        type: String,
        required: true,
    },
    uploadedAt: {
        type: Date,
        default: Date.now,
    },
});

module.exports = mongoose.model('ImagePair', ImagePairSchema);
