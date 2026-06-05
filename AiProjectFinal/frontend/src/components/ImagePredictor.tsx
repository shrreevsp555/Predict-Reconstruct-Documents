import React, { useState, useRef } from 'react';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

const ImagePredictor: React.FC = () => {
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [prediction, setPrediction] = useState<string | null>(null);
    const [originalText, setOriginalText] = useState<string | null>(null);
    const [confidence, setConfidence] = useState<number | null>(null);
    const [predictionLevel, setPredictionLevel] = useState<string | null>(null);
    const [loading, setLoading] = useState<boolean>(false);
    const [preview, setPreview] = useState<string | null>(null);
    const [sourceLang, setSourceLang] = useState<string>('eng');
    const [language, setLanguage] = useState<string>('eng');

    // Ref for the content to download
    const exportRef = useRef<HTMLDivElement>(null);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            setSelectedFile(file);
            setPreview(URL.createObjectURL(file));
            setPrediction(null);
            setOriginalText(null);
            setConfidence(null);
            setPredictionLevel(null);
        }
    };

    const handlePredict = async () => {
        if (!selectedFile) return;

        setLoading(true);
        setPrediction(null);
        setOriginalText(null);
        setConfidence(null);
        setPredictionLevel(null);
        const formData = new FormData();
        formData.append('image', selectedFile);
        formData.append('language', language);
        formData.append('sourceLang', sourceLang);

        try {
            const response = await fetch('http://localhost:5000/api/images/predict', {
                method: 'POST',
                body: formData,
            });

            const data = await response.json();
            if (response.ok) {
                setPrediction(data.prediction);
                setOriginalText(data.originalText);
                setConfidence(data.confidence);
                setPredictionLevel(data.predictionLevel);
            } else {
                setPrediction("Error: " + (data.error || data.msg || "Unknown error"));
            }
        } catch (error) {
            console.error("Prediction Error:", error);
            setPrediction("Error connecting to server.");
        } finally {
            setLoading(false);
        }
    };

    const getPredictionColor = (level: string | null) => {
        switch (level) {
            case 'High': return '#4caf50'; // Green
            case 'Medium': return '#ff9800'; // Orange
            case 'Low': return '#f44336'; // Red
            default: return '#9e9e9e'; // Grey
        }
    };

    const downloadAsImage = async () => {
        if (!exportRef.current) return;

        try {
            const canvas = await html2canvas(exportRef.current, {
                backgroundColor: '#1a1a1a', // Match the card background
                scale: 2, // Higher quality
                logging: false,
                useCORS: true
            });

            const image = canvas.toDataURL("image/png");
            const link = document.createElement('a');
            link.href = image;
            link.download = `ai-prediction-${Date.now()}.png`;
            link.click();
        } catch (err) {
            console.error("Error exporting image:", err);
        }
    };

    const downloadAsPDF = async () => {
        if (!exportRef.current) return;

        try {
            const canvas = await html2canvas(exportRef.current, {
                backgroundColor: '#1a1a1a',
                scale: 2,
                logging: false,
                useCORS: true
            });

            const imgData = canvas.toDataURL('image/png');
            const pdf = new jsPDF({
                orientation: 'portrait',
                unit: 'px',
                format: [canvas.width / 2, canvas.height / 2]
            });

            pdf.addImage(imgData, 'PNG', 0, 0, canvas.width / 2, canvas.height / 2);
            pdf.save(`ai-prediction-${Date.now()}.pdf`);
        } catch (err) {
            console.error("Error exporting PDF:", err);
        }
    };

    return (
        <div className="predict-container" style={{ padding: '2rem', maxWidth: '600px', margin: 'auto' }}>
            <h2 style={{ textAlign: 'center', color: '#fff', marginBottom: '20px' }}>AI Recognizer & Translator</h2>
            <div className="card" style={{
                background: 'rgba(255, 255, 255, 0.1)',
                backdropFilter: 'blur(10px)',
                padding: '2rem',
                borderRadius: '20px',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.37)'
            }}>
                <input
                    type="file"
                    onChange={handleFileChange}
                    accept="image/*"
                    style={{
                        display: 'block',
                        width: '100%',
                        marginBottom: '20px',
                        color: '#fff'
                    }}
                />

                <div style={{ marginBottom: '20px' }}>
                    <label style={{ color: '#fff', display: 'block', marginBottom: '8px', fontSize: '0.9rem' }}>Document Language (Source):</label>
                    <select
                        value={sourceLang}
                        onChange={(e) => setSourceLang(e.target.value)}
                        style={{
                            width: '100%',
                            padding: '10px',
                            borderRadius: '10px',
                            background: 'rgba(255,255,255,0.1)',
                            color: '#fff',
                            border: '1px solid rgba(255, 255, 255, 0.2)',
                            outline: 'none',
                            cursor: 'pointer',
                            marginBottom: '15px'
                        }}
                    >
                        <option value="eng" style={{ background: '#333' }}>English</option>
                        <option value="tam" style={{ background: '#333' }}>Tamil (தமிழ்)</option>
                        <option value="hin" style={{ background: '#333' }}>Hindi (हिन्दी)</option>
                    </select>

                    <label style={{ color: '#fff', display: 'block', marginBottom: '8px', fontSize: '0.9rem' }}>Translate to (Target):</label>
                    <select
                        value={language}
                        onChange={(e) => setLanguage(e.target.value)}
                        style={{
                            width: '100%',
                            padding: '10px',
                            borderRadius: '10px',
                            background: 'rgba(255,255,255,0.1)',
                            color: '#fff',
                            border: '1px solid rgba(255, 255, 255, 0.2)',
                            outline: 'none',
                            cursor: 'pointer'
                        }}
                    >
                        <option value="eng" style={{ background: '#333' }}>English</option>
                        <option value="tam" style={{ background: '#333' }}>Tamil (தமிழ்)</option>
                        <option value="hin" style={{ background: '#333' }}>Hindi (हिन्दी)</option>
                    </select>
                </div>

                {preview && (
                    <div style={{ marginBottom: '20px', textAlign: 'center' }}>
                        <img
                            src={preview}
                            alt="Preview"
                            style={{ maxWidth: '100%', maxHeight: '300px', borderRadius: '10px' }}
                        />
                    </div>
                )}

                <button
                    onClick={handlePredict}
                    disabled={!selectedFile || loading}
                    style={{
                        width: '100%',
                        padding: '12px',
                        borderRadius: '10px',
                        border: 'none',
                        background: loading ? '#666' : 'linear-gradient(45deg, #00d2ff 0%, #3a7bd5 100%)',
                        color: '#fff',
                        fontWeight: 'bold',
                        cursor: loading ? 'not-allowed' : 'pointer',
                        transition: 'transform 0.2s',
                        marginBottom: '15px'
                    }}
                >
                    {loading ? 'Analyzing & Translating...' : 'Recognize & Translate'}
                </button>

                {(prediction || originalText) && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                        {/* Wrapper for Exporting */}
                        <div ref={exportRef} style={{ padding: '20px', background: '#1a1a1a', borderRadius: '15px' }}>
                            {preview && (
                                <div style={{ marginBottom: '15px', textAlign: 'center' }}>
                                    <p style={{ color: '#aaa', fontSize: '0.7rem', textTransform: 'uppercase', marginBottom: '5px' }}>Source Image</p>
                                    <img src={preview} alt="Export" style={{ maxWidth: '100%', maxHeight: '200px', borderRadius: '8px' }} />
                                </div>
                            )}

                            {predictionLevel && (
                                <div style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    background: 'rgba(255,255,255,0.05)',
                                    padding: '10px 15px',
                                    borderRadius: '10px',
                                    marginBottom: '15px'
                                }}>
                                    <span style={{ color: '#fff', fontSize: '0.9rem' }}>Prediction Accuracy:</span>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        <span style={{
                                            padding: '4px 10px',
                                            borderRadius: '20px',
                                            fontSize: '0.75rem',
                                            fontWeight: 'bold',
                                            background: getPredictionColor(predictionLevel),
                                            color: '#fff'
                                        }}>
                                            {predictionLevel}
                                        </span>
                                        <span style={{ color: '#aaa', fontSize: '0.8rem' }}>
                                            {confidence ? `${Math.round(confidence)}%` : ''}
                                        </span>
                                    </div>
                                </div>
                            )}

                            <div style={{ padding: '15px', background: 'rgba(0,0,0,0.3)', borderRadius: '10px', color: '#fff', marginBottom: '10px' }}>
                                <h4 style={{ marginTop: 0, color: '#00d2ff', fontSize: '0.8rem' }}>Detected Text:</h4>
                                <p style={{ whiteSpace: 'pre-wrap', margin: 0, fontSize: '0.9rem' }}>{originalText || "Searching..."}</p>
                            </div>

                            {prediction && (
                                <div style={{ padding: '15px', background: 'rgba(0,210,255,0.1)', borderRadius: '10px', color: '#fff', border: '1px solid rgba(0,210,255,0.2)' }}>
                                    <h4 style={{ marginTop: 0, color: '#00d2ff', fontSize: '0.8rem' }}>Translation ({language.toUpperCase()}):</h4>
                                    <p style={{ whiteSpace: 'pre-wrap', margin: 0, fontWeight: 'bold', fontSize: '1rem' }}>{prediction}</p>
                                </div>
                            )}

                            <div style={{ textAlign: 'right', marginTop: '10px' }}>
                                <p style={{ color: 'rgba(255,255,255,0.2)', fontSize: '0.6rem', margin: 0 }}>Generated by AI Recognizer</p>
                            </div>
                        </div>

                        {/* Export Buttons */}
                        <div style={{ display: 'flex', gap: '10px' }}>
                            <button
                                onClick={downloadAsImage}
                                style={{
                                    flex: 1,
                                    padding: '10px',
                                    borderRadius: '10px',
                                    border: '1px solid #3a7bd5',
                                    background: 'transparent',
                                    color: '#3a7bd5',
                                    fontSize: '0.85rem',
                                    fontWeight: 'bold',
                                    cursor: 'pointer',
                                    transition: 'all 0.2s'
                                }}
                                onMouseEnter={(e) => {
                                    e.currentTarget.style.background = '#3a7bd5';
                                    e.currentTarget.style.color = '#fff';
                                }}
                                onMouseLeave={(e) => {
                                    e.currentTarget.style.background = 'transparent';
                                    e.currentTarget.style.color = '#3a7bd5';
                                }}
                            >
                                🖼️ Download Image
                            </button>
                            <button
                                onClick={downloadAsPDF}
                                style={{
                                    flex: 1,
                                    padding: '10px',
                                    borderRadius: '10px',
                                    border: '1px solid #f44336',
                                    background: 'transparent',
                                    color: '#f44336',
                                    fontSize: '0.85rem',
                                    fontWeight: 'bold',
                                    cursor: 'pointer',
                                    transition: 'all 0.2s'
                                }}
                                onMouseEnter={(e) => {
                                    e.currentTarget.style.background = '#f44336';
                                    e.currentTarget.style.color = '#fff';
                                }}
                                onMouseLeave={(e) => {
                                    e.currentTarget.style.background = 'transparent';
                                    e.currentTarget.style.color = '#f44336';
                                }}
                            >
                                📄 Download PDF
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ImagePredictor;
