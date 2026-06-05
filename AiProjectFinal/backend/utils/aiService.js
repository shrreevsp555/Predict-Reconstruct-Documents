const fs = require('fs');
const axios = require('axios');
const FormData = require('form-data');
const { translate } = require('google-translate-api-x');
const Tesseract = require('tesseract.js');
const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config();
const { convertPdfToPngFile } = require('./pdfProcessor');
const path = require('path');
const sharp = require('sharp');
/**
 * Preprocesses an image using sharp to improve OCR accuracy
 * @param {string} inputPath Original image path
 * @param {string} outputPath Target processed image path
 * @returns {Promise<string>} Path to the processed image
 */
async function preprocessImageForOCR(inputPath, outputPath) {
    try {
        await sharp(inputPath)
            .grayscale() // Convert to grayscale
            // Resize (upscale) often helps Tesseract see characters better
            // We use a safe upscale (x2 or similar) if image is small, but simple Resize by 150%
            .resize({ width: await sharp(inputPath).metadata().then(m => Math.round(m.width * 1.5)) })
            // Tesseract performs slightly better on PNGs for sharpness
            .toFormat('png')
            .toFile(outputPath);
        return outputPath;
    } catch (err) {
        console.error("Error preprocessing image:", err);
        // Fallback to original if preprocessing fails
        return inputPath;
    }
}

/**
 * Recognizes text in an image using Gemini API for Tamil/Hindi and OCR.space for others.
 * @param {string} imagePath Path to the image file on disk.
 * @param {string} sourceLang Source language code ('eng', 'tam', 'hin').
 * @param {string} targetLang Target language for translation (e.g., 'tam', 'hin', 'eng').
 * @returns {Promise<object>} Extracted English text and its translation.
 */
async function extractTextWithGemini(imagePath, languageCode) {
    if (!process.env.GEMINI_API_KEY) {
        throw new Error("GEMINI_API_KEY is missing in your .env file.");
    }

    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    // Using gemini-2.5-flash as it is fast and excellent at OCR
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    function fileToGenerativePart(path, mimeType) {
        return {
            inlineData: {
                data: Buffer.from(fs.readFileSync(path)).toString("base64"),
                mimeType
            },
        };
    }

    const langName = languageCode === 'tam' ? 'Tamil' : 'Hindi';
    const prompt = `Extract all the ${langName} text from this image exactly as it appears. Do not translate it. Only output the extracted text, nothing else.`;

    // Determine mime type from extension
    const ext = path.extname(imagePath).toLowerCase();
    let mimeType = 'image/jpeg';
    if (ext === '.png') mimeType = 'image/png';
    else if (ext === '.webp') mimeType = 'image/webp';
    else if (ext === '.heic') mimeType = 'image/heic';
    else if (ext === '.pdf') mimeType = 'application/pdf'; // Gemini supports PDF directly

    const imageParts = [
        fileToGenerativePart(imagePath, mimeType)
    ];

    try {
        const result = await model.generateContent([prompt, ...imageParts]);
        const response = await result.response;
        return response.text().trim();
    } catch (error) {
        console.error("Gemini API Error:", error);
        throw new Error("Failed to extract text using Gemini.");
    }
}

/**
 * Recognizes text in an image using OCR.space API (or Tesseract for Tamil) and translates it.
 * @param {string} imagePath Path to the image file on disk.
 * @param {string} sourceLang Source language code ('eng', 'tam', 'hin').
 * @param {string} targetLang Target language for translation (e.g., 'tam', 'hin', 'eng').
 * @returns {Promise<object>} Extracted English text and its translation.
 */
async function predictImage(imagePath, sourceLang = 'eng', targetLang = 'eng') {
    try {
        if (!fs.existsSync(imagePath)) {
            throw new Error(`File not found: ${imagePath}`);
        }

        const transMap = {
            'tam': 'ta',
            'hin': 'hi',
            'eng': 'en'
        };

        const dest = transMap[targetLang] || 'en';
        let ocrLanguage = sourceLang;

        let detectedText = "";
        let confidence = 0;

        // Gemini for Tamil and Hindi (Significantly higher accuracy)
        if (ocrLanguage === 'tam' || ocrLanguage === 'hin') {
            console.log(`Using Gemini for ${ocrLanguage} OCR...`);

            try {
                // If PDF, we can either send the whole PDF to Gemini, or still split it.
                // Gemini supports up to 3600 pages for PDF directly. Let's send it directly.
                detectedText = await extractTextWithGemini(imagePath, ocrLanguage);

                // Assuming high confidence since Gemini tends to be highly accurate
                // If we get an empty string, we can drop the confidence to 0
                confidence = detectedText.length > 0 ? 95 : 0;
                console.log("Gemini Detected Text:", detectedText.substring(0, 100) + "...");

            } catch (geminiError) {
                console.error("Gemini OCR Error:", geminiError);
                throw geminiError;
            }

        } else {
            // Use OCR.space for others (English, etc.)
            let ocrEngine = '2';
            // Hindi removed from here as it's now handled by Tesseract

            const apiKey = process.env.OCR_API_KEY || 'helloworld';

            console.log(`Sending image to OCR.space API... (OCR Language: ${ocrLanguage}, Engine: ${ocrEngine})`);

            // Warn if using default key
            if (apiKey === 'helloworld') {
                console.warn("WARNING: Using default 'helloworld' API key. This key has strict size/rate limits and may fail for PDFs or large images. Please get a free key at https://ocr.space/OCRAPI");
            }

            const formData = new FormData();
            formData.append('apikey', apiKey);
            formData.append('language', ocrLanguage);
            formData.append('isOverlayRequired', 'false');
            formData.append('scale', 'true');
            formData.append('OCREngine', ocrEngine);
            formData.append('file', fs.createReadStream(imagePath));

            let ocrResponse;
            try {
                ocrResponse = await axios.post('https://api.ocr.space/parse/image', formData, {
                    headers: { ...formData.getHeaders() },
                    timeout: 60000, // 60 seconds timeout
                    maxContentLength: Infinity,
                    maxBodyLength: Infinity
                });
            } catch (networkError) {
                if (networkError.code === 'ECONNRESET') {
                    throw new Error("Connection to OCR server was reset. This often happens with the 'helloworld' API key on large files (PDFs) or slow networks. Please try a smaller file or use a personal API key.");
                }
                throw networkError;
            }

            if (ocrResponse.data.IsErroredOnProcessing) {
                // If specific language error, maybe try English/Auto? But for now throw.
                throw new Error(`OCR API Error: ${ocrResponse.data.ErrorMessage}`);
            }

            const parsedResults = ocrResponse.data.ParsedResults;
            if (parsedResults && parsedResults.length > 0) {
                // Aggregate text from all pages
                detectedText = parsedResults.map(page => page.ParsedText).join('\n\n--- Page Break ---\n\n').trim();

                // Calculate average confidence (mock 95 as specific confidence per page isn't always reliable/available in simple mode, 
                // but real OCR.space returns it per line/word if overlay is true. keeping simple for now)
                confidence = 95;
            }
            console.log(`OCR API Detected ${parsedResults.length} pages.`);
        }

        if (!detectedText) {
            return { originalText: "", translatedText: "No text detected.", confidence: 0 };
        }

        // Translation logic
        let translatedText = detectedText;

        const sourceCode = transMap[sourceLang] || 'auto';
        const targetCode = transMap[targetLang] || 'en';

        // Translate if detection was successful AND (languages differ OR target is explicitly requested)
        if (detectedText && sourceCode !== targetCode) {
            console.log(`Translating from ${sourceLang} (${sourceCode}) to ${targetLang} (${targetCode}) using Gemini...`);
            try {
                if (!process.env.GEMINI_API_KEY) throw new Error("GEMINI_API_KEY missing");
                
                const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
                const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
                
                const langNames = {
                    'tam': 'Tamil',
                    'hin': 'Hindi',
                    'eng': 'English',
                    'ta': 'Tamil',
                    'hi': 'Hindi',
                    'en': 'English'
                };
                
                const sourceName = langNames[sourceLang] || sourceCode;
                const targetName = langNames[targetLang] || targetCode;

                const prompt = `You are a highly accurate professional translator. Translate the following text from ${sourceName} to ${targetName}. Provide ONLY the translated text without any conversational filler, explanations, or quotes. Preserve the original formatting, line breaks, and punctuation where possible.\n\nText to translate:\n${detectedText}`;

                const result = await model.generateContent(prompt);
                const response = await result.response;
                translatedText = response.text().trim();
                
                console.log("Gemini Translation Successful.");
            } catch (transError) {
                console.error("Translation error with Gemini:", transError.message);
                console.log("Falling back to google-translate-api-x...");
                try {
                    const res = await translate(detectedText, {
                        from: sourceCode === 'auto' ? undefined : sourceCode,
                        to: targetCode,
                        forceBatch: false,
                        autoCorrect: true
                    });
                    translatedText = res.text;
                    console.log("Fallback Translation Successful.");
                } catch (fallbackError) {
                    console.error("Fallback Translation error:", fallbackError.message);
                }
            }
        } else if (sourceCode === targetCode) {
            console.log("Source and Target languages are the same, skipping translation.");
        }

        return {
            originalText: detectedText,
            translatedText,
            confidence
        };

    } catch (error) {
        console.error("AI Service Error:", error.message);
        throw new Error(`OCR Error: ${error.message}`);
    }
}

module.exports = { predictImage };
