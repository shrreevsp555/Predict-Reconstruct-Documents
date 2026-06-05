const { Canvas, Image } = require("skia-canvas");
const fs = require("fs");
const path = require("path");

// Patch global environment for pdf.js default factory
if (!global.HTMLCanvasElement) {
    global.HTMLCanvasElement = Canvas;
}
if (!global.document) {
    global.document = {
        createElement: (tag) => {
            if (tag === 'canvas') {
                return new Canvas(1, 1);
            }
            return {};
        }
    };
}

/**
 * Gets the total number of pages in a PDF file.
 * @param {string} pdfPath Path to the PDF file.
 * @returns {Promise<number>} Number of pages.
 */
async function getPdfPageCount(pdfPath) {
    try {
        const pdfjsLib = await import("pdfjs-dist/legacy/build/pdf.mjs");
        const data = new Uint8Array(fs.readFileSync(pdfPath));
        const loadingTask = pdfjsLib.getDocument({
            data: data,
            fontExtraProperties: true,
            disableFontFace: true,
            verbosity: 0
        });
        const pdfDocument = await loadingTask.promise;
        return pdfDocument.numPages;
    } catch (error) {
        console.error("Error getting PDF page count:", error);
        return 0;
    }
}

/**
 * Converts a specific page of a PDF to a PNG image buffer.
 * @param {string} pdfPath Path to the PDF file.
 * @param {number} pageNum Page number to convert (1-based).
 * @param {number} scale Scale factor for rendering (default 2.0 for better OCR quality).
 * @returns {Promise<Buffer>} PNG buffer of the rendered page.
 */
async function convertPdfToImageBuffer(pdfPath, pageNum = 1, scale = 4.5) {
    try {
        const pdfjsLib = await import("pdfjs-dist/legacy/build/pdf.mjs");

        const data = new Uint8Array(fs.readFileSync(pdfPath));
        const loadingTask = pdfjsLib.getDocument({
            data: data,
            fontExtraProperties: true,
            disableFontFace: true,
            verbosity: 0 // Suppress warnings
        });
        const pdfDocument = await loadingTask.promise;

        if (pageNum > pdfDocument.numPages || pageNum < 1) {
            throw new Error(`Page ${pageNum} out of range (Total: ${pdfDocument.numPages})`);
        }

        const page = await pdfDocument.getPage(pageNum);
        const viewport = page.getViewport({ scale: scale });

        const canvas = new Canvas(viewport.width, viewport.height);
        const ctx = canvas.getContext("2d");

        // Monkey-patch drawImage to handle pdf.js CanvasElement shim
        const originalDrawImage = ctx.drawImage;
        ctx.drawImage = function (image, ...args) {
            if (image && image.constructor.name !== 'Canvas' && image.constructor.name !== 'Image') {
                // If it's the CanvasElement shim from pdf.js, convert to Image
                if (image.toBuffer) {
                    try {
                        // Fix for skia-canvas toBuffer requiring format
                        const buffer = image.toBuffer("image/png");
                        const img = new Image();
                        img.src = buffer;
                        return originalDrawImage.call(this, img, ...args);
                    } catch (e) {
                        console.error("Error converting shim to image:", e);
                    }
                }
            }
            return originalDrawImage.call(this, image, ...args);
        };

        await page.render({
            canvasContext: ctx,
            viewport: viewport,
            canvasFactory: {
                create: (width, height) => {
                    const c = new Canvas(width, height);
                    const ctx = c.getContext("2d");
                    return { canvas: c, context: ctx };
                },
                reset: (canvasAndContext, width, height) => {
                    canvasAndContext.canvas.width = width;
                    canvasAndContext.canvas.height = height;
                },
                destroy: (canvasAndContext) => {
                    // no-op
                }
            }
        }).promise;

        return await canvas.toBuffer("png");
    } catch (error) {
        console.error("Error in convertPdfToImageBuffer:", error);
        throw error;
    }
}

/**
 * Converts a PDF page to a temporary PNG file.
 * @param {string} pdfPath Path to source PDF.
 * @param {number} pageNum Page number to convert.
 * @param {string} outputDir Directory to save the temp image.
 * @returns {Promise<string>} Path to the generated PNG file.
 */
async function convertPdfToPngFile(pdfPath, pageNum = 1, outputDir = './uploads') {
    const buffer = await convertPdfToImageBuffer(pdfPath, pageNum);
    const filename = `temp_ocr_${Date.now()}_p${pageNum}.png`;
    const outputPath = path.join(outputDir, filename);
    fs.writeFileSync(outputPath, buffer);
    return outputPath;
}

module.exports = { convertPdfToImageBuffer, convertPdfToPngFile, getPdfPageCount };
