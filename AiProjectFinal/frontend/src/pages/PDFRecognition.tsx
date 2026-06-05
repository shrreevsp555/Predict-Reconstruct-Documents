import React, { useState, useRef } from 'react';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import { FileText, ArrowRight, CheckCircle, AlertCircle } from 'lucide-react';

const PDFRecognition: React.FC = () => {
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [prediction, setPrediction] = useState<string | null>(null);
    const [originalText, setOriginalText] = useState<string | null>(null);
    const [confidence, setConfidence] = useState<number | null>(null);
    const [predictionLevel, setPredictionLevel] = useState<string | null>(null);
    const [loading, setLoading] = useState<boolean>(false);
    const [preview, setPreview] = useState<string | null>(null);
    const [sourceLang, setSourceLang] = useState<string>('eng');
    const [language, setLanguage] = useState<string>('eng');

    const exportRef = useRef<HTMLDivElement>(null);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            if (file.type !== 'application/pdf') {
                alert('Please upload a PDF file');
                return;
            }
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
        formData.append('image', selectedFile); // Backend expects 'image' field even for PDF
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
            case 'High': return '#4caf50';
            case 'Medium': return '#ff9800';
            case 'Low': return '#f44336';
            default: return '#9e9e9e';
        }
    };

    const downloadAsImage = async () => {
        if (!exportRef.current) return;
        try {
            const canvas = await html2canvas(exportRef.current, {
                backgroundColor: '#1a1a1a',
                scale: 2,
                logging: false,
                useCORS: true
            });
            const image = canvas.toDataURL("image/png");
            const link = document.createElement('a');
            link.href = image;
            link.download = `pdf-prediction-${Date.now()}.png`;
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
            pdf.save(`pdf-prediction-${Date.now()}.pdf`);
        } catch (err) {
            console.error("Error exporting PDF:", err);
        }
    };

    return (
        <div className="predict-container" style={{ padding: '2rem', maxWidth: '800px', margin: 'auto' }}>
            <h2 style={{ textAlign: 'center', color: '#fff', marginBottom: '20px' }}>PDF Recognizer & Translator</h2>

            <div className="card" style={{
                background: 'rgba(255, 255, 255, 0.1)',
                backdropFilter: 'blur(10px)',
                padding: '2rem',
                borderRadius: '20px',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.37)'
            }}>
                <div style={{ marginBottom: '20px' }}>
                    <label className="upload-area" style={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        padding: '30px',
                        border: '2px dashed rgba(255,255,255,0.3)',
                        borderRadius: '15px',
                        cursor: 'pointer',
                        transition: 'all 0.3s'
                    }}>
                        <FileText size={48} color="#00d2ff" style={{ marginBottom: '10px' }} />
                        <span style={{ color: '#fff', fontSize: '1.1rem' }}>Click to Upload PDF</span>
                        <span style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.9rem' }}>Supports .pdf files</span>
                        <input
                            type="file"
                            onChange={handleFileChange}
                            accept="application/pdf"
                            hidden
                        />
                    </label>
                </div>

                {selectedFile && (
                    <div style={{ marginBottom: '20px', padding: '10px', background: 'rgba(255,255,255,0.05)', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <FileText size={24} color="#fff" />
                            <span style={{ color: '#fff' }}>{selectedFile.name}</span>
                        </div>
                        <CheckCircle size={20} color="#4caf50" />
                    </div>
                )}

                <div style={{ marginBottom: '20px' }}>
                    <label style={{ color: '#fff', display: 'block', marginBottom: '8px', fontSize: '0.9rem' }}>Document Language (Source):</label>
                    <select
                        value={sourceLang}
                        onChange={(e) => setSourceLang(e.target.value)}
                        style={{
                            width: '100%',
                            padding: '12px',
                            borderRadius: '10px',
                            background: 'rgba(0,0,0,0.3)',
                            color: '#fff',
                            border: '1px solid rgba(255, 255, 255, 0.1)',
                            outline: 'none',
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
                            padding: '12px',
                            borderRadius: '10px',
                            background: 'rgba(0,0,0,0.3)',
                            color: '#fff',
                            border: '1px solid rgba(255, 255, 255, 0.1)',
                            outline: 'none',
                        }}
                    >
                        <option value="eng" style={{ background: '#333' }}>English</option>
                        <option value="tam" style={{ background: '#333' }}>Tamil (தமிழ்)</option>
                        <option value="hin" style={{ background: '#333' }}>Hindi (हिन्दी)</option>
                    </select>
                </div>

                {preview && (
                    <div style={{ marginBottom: '20px', textAlign: 'center', height: '400px', borderRadius: '10px', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.1)' }}>
                        <iframe
                            src={preview}
                            title="PDF Preview"
                            width="100%"
                            height="100%"
                            style={{ border: 'none' }}
                        />
                    </div>
                )}

                <button
                    onClick={handlePredict}
                    disabled={!selectedFile || loading}
                    style={{
                        width: '100%',
                        padding: '15px',
                        borderRadius: '10px',
                        border: 'none',
                        background: loading ? '#666' : 'linear-gradient(90deg, #ff00cc 0%, #333399 100%)', // Different gradient for distinction
                        color: '#fff',
                        fontWeight: 'bold',
                        fontSize: '1.1rem',
                        cursor: loading ? 'not-allowed' : 'pointer',
                        transition: 'transform 0.2s',
                        marginBottom: '25px',
                        boxShadow: '0 4px 15px rgba(0,0,0,0.2)'
                    }}
                >
                    {loading ? 'Processing PDF...' : 'Recognize Text from PDF'}
                </button>

                {(prediction || originalText) && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                        <div ref={exportRef} style={{ padding: '25px', background: '#1a1a1a', borderRadius: '15px', border: '1px solid #333' }}>
                            <div style={{ borderBottom: '1px solid #333', paddingBottom: '15px', marginBottom: '15px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <h3 style={{ margin: 0, color: '#fff', fontSize: '1.2rem' }}>Recognition Results</h3>
                                {predictionLevel && (
                                    <span style={{
                                        padding: '5px 12px',
                                        borderRadius: '20px',
                                        fontSize: '0.8rem',
                                        fontWeight: 'bold',
                                        background: getPredictionColor(predictionLevel),
                                        color: '#fff'
                                    }}>
                                        {predictionLevel} Confidence ({confidence ? Math.round(confidence) : 0}%)
                                    </span>
                                )}
                            </div>

                            <div style={{ marginBottom: '20px' }}>
                                <h4 style={{ color: '#aaa', fontSize: '0.8rem', marginBottom: '8px', textTransform: 'uppercase' }}>Detected Text</h4>
                                <div style={{ background: 'rgba(255,255,255,0.05)', padding: '15px', borderRadius: '8px', color: '#e0e0e0', whiteSpace: 'pre-wrap', maxHeight: '200px', overflowY: 'auto' }}>
                                    {originalText || "No text detected."}
                                </div>
                            </div>

                            {prediction && (
                                <div>
                                    <h4 style={{ color: '#00d2ff', fontSize: '0.8rem', marginBottom: '8px', textTransform: 'uppercase' }}>Translation ({language.toUpperCase()})</h4>
                                    <div style={{ background: 'rgba(0, 210, 255, 0.05)', padding: '15px', borderRadius: '8px', color: '#00d2ff', whiteSpace: 'pre-wrap', border: '1px solid rgba(0,210,255,0.2)' }}>
                                        {prediction}
                                    </div>
                                </div>
                            )}
                        </div>

                        <div style={{ display: 'flex', gap: '15px' }}>
                            <button
                                onClick={downloadAsImage}
                                style={{
                                    flex: 1,
                                    padding: '12px',
                                    borderRadius: '10px',
                                    border: '1px solid #3a7bd5',
                                    background: 'rgba(58, 123, 213, 0.1)',
                                    color: '#3a7bd5',
                                    fontWeight: 'bold',
                                    cursor: 'pointer'
                                }}
                            >
                                Download as Image
                            </button>
                            <button
                                onClick={downloadAsPDF}
                                style={{
                                    flex: 1,
                                    padding: '12px',
                                    borderRadius: '10px',
                                    border: '1px solid #f44336',
                                    background: 'rgba(244, 67, 54, 0.1)',
                                    color: '#f44336',
                                    fontWeight: 'bold',
                                    cursor: 'pointer'
                                }}
                            >
                                Download as PDF
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default PDFRecognition;
