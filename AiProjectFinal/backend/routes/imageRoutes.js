const express = require('express');
const multer = require('multer');
const path = require('path');
const ImagePair = require('../models/ImagePair');
const Recognition = require('../models/Recognition');
const { predictImage } = require('../utils/aiService');
const router = express.Router();

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + '-' + file.originalname);
    },
});

const upload = multer({ storage });

// API: Upload image1 and image2 at the same time
router.post('/upload-both', upload.fields([{ name: 'image1', maxCount: 1 }, { name: 'image2', maxCount: 1 }]), async (req, res) => {
    try {
        const { files } = req;
        if (!files.image1 || !files.image2) {
            return res.status(400).json({ msg: 'Please upload both images' });
        }

        const newImagePair = new ImagePair({
            image1: files.image1[0].path,
            originalName1: files.image1[0].originalname,
            image2: files.image2[0].path,
            originalName2: files.image2[0].originalname,
        });

        await newImagePair.save();
        res.json(newImagePair);
    } catch (err) {
        res.status(500).send('Server Error');
    }
});

// API: Upload image1 and Get a random image2 from existing ones
router.post('/upload-one', upload.single('image1'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ msg: 'Please upload image1' });
        }

        // Find the specific image2 from existing pairs where originalName1 matches
        const existingPair = await ImagePair.findOne({ originalName1: req.file.originalname }).sort({ uploadedAt: -1 });

        let matchedImage2 = 'uploads/default-image2.jpg'; // Fallback
        let isMatched = false;

        if (existingPair) {
            matchedImage2 = existingPair.image2;
            isMatched = true;
        } else {
            // Fallback to random if no specific match found
            const count = await ImagePair.countDocuments();
            if (count > 0) {
                const random = Math.floor(Math.random() * count);
                const randomPair = await ImagePair.findOne().skip(random);
                matchedImage2 = randomPair.image2;
            }
        }

        const newImagePair = new ImagePair({
            image1: req.file.path,
            originalName1: req.file.originalname,
            image2: matchedImage2,
            originalName2: existingPair ? existingPair.originalName2 : 'default',
        });

        await newImagePair.save();
        res.json({
            ...newImagePair.toObject(),
            retrievedImage2: matchedImage2,
            isMatched: isMatched
        });
    } catch (err) {
        res.status(500).send('Server Error');
    }
});

// API: Predict image content using AI
router.post('/predict', upload.single('image'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ msg: 'No image uploaded' });
        }

        const { language, sourceLang } = req.body;
        const result = await predictImage(req.file.path, sourceLang || 'eng', language || 'eng');

        // Calculate Prediction Level
        let predictionLevel = 'Unknown';
        if (result.confidence >= 80) {
            predictionLevel = 'High';
        } else if (result.confidence >= 50) {
            predictionLevel = 'Medium';
        } else {
            predictionLevel = 'Low';
        }

        // Save recognition history to database
        const newRecognition = new Recognition({
            imagePath: req.file.path,
            originalName: req.file.originalname,
            detectedText: result.originalText || "No text detected",
            translatedText: result.translatedText,
            targetLanguage: language || 'eng',
            confidence: result.confidence,
            predictionLevel: predictionLevel
        });
        await newRecognition.save();

        res.json({
            prediction: result.translatedText,
            originalText: result.originalText,
            imagePath: req.file.path,
            originalName: req.file.originalname,
            recognitionId: newRecognition._id,
            confidence: result.confidence,
            predictionLevel: predictionLevel
        });
    } catch (err) {
        console.error('Prediction Error:', err);
        res.status(500).json({ msg: 'Error processing prediction', error: err.message });
    }
});

// API: Get all
router.get('/all', async (req, res) => {
    try {
        const pairs = await ImagePair.find().sort({ uploadedAt: -1 });
        res.json(pairs);
    } catch (err) {
        res.status(500).send('Server Error');
    }
});

// API: Get all
router.get('/all-recognition', async (req, res) => {
    try {
        const pairs = await Recognition.find().sort({ uploadedAt: -1 });
        res.json(pairs);
    } catch (err) {
        res.status(500).send('Server Error');
    }
});

module.exports = router;
