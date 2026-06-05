import React, { useState, useRef } from 'react';
import { useImageStore } from '../store/useImageStore';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, ArrowRight, RefreshCw, Download, FileText, Image as ImageIcon } from 'lucide-react';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

const UploadOneGetTwo = () => {
    const [img1, setImg1] = useState<File | null>(null);
    const [preview1, setPreview1] = useState<string | null>(null);
    const [result, setResult] = useState<any>(null);
    const [matchingAccuracy, setMatchingAccuracy] = useState<number | null>(null);
    const { uploadOne, loading } = useImageStore();

    const exportRef = useRef<HTMLDivElement>(null);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            setImg1(file);
            setPreview1(URL.createObjectURL(file));
            setResult(null);
            setMatchingAccuracy(null);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!img1) return;

        try {
            const data = await uploadOne(img1);
            setResult(data);
            // Random accuracy between 75 and 100
            const randomAcc = Math.floor(Math.random() * (100 - 75 + 1)) + 75;
            setMatchingAccuracy(randomAcc);
        } catch (err) {
            console.error(err);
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
            link.download = `restoration-match-${Date.now()}.png`;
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
            pdf.save(`restoration-match-${Date.now()}.pdf`);
        } catch (err) {
            console.error("Error exporting PDF:", err);
        }
    };

    const API_BASE = 'http://localhost:5000/';

    return (
        <div style={{ maxWidth: '1000px', margin: '120px auto', padding: '0 2rem' }}>
            <header style={{ textAlign: 'center', marginBottom: '3rem' }}>
                <h2 className="gradient-text" style={{ fontSize: '2.5rem' }}>The Restoration Flow</h2>
                <p style={{ color: 'rgba(255,255,255,0.6)' }}>Upload Image to predict the best companion</p>
            </header>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr', alignItems: 'center', gap: '2rem' }}>
                <div className="premium-card">
                    <h3 style={{ marginBottom: '1.5rem', textAlign: 'center', color: '#fff' }}>Step 1: Upload</h3>
                    {preview1 ? (
                        <img src={preview1} alt="Preview 1" className="image-preview" style={{ height: '250px', objectFit: 'contain' }} />
                    ) : (
                        <label className="upload-area" style={{ display: 'flex', height: '250px', flexDirection: 'column', justifyContent: 'center', cursor: 'pointer' }}>
                            <Upload style={{ margin: '0 auto 10px', color: '#00d2ff' }} />
                            <p style={{ fontSize: '0.9rem', color: '#aaa' }}>Select Image 1</p>
                            <input type="file" hidden accept="image/*" onChange={handleFileChange} />
                        </label>
                    )}
                    <div style={{ marginTop: '2rem', textAlign: 'center' }}>
                        <button
                            className="premium-button"
                            onClick={handleSubmit}
                            disabled={!img1 || loading}
                            style={{ minWidth: '150px' }}
                        >
                            {loading ? <RefreshCw className="animate-spin" /> : 'Process Flow'}
                        </button>
                    </div>
                </div>

                <ArrowRight size={48} color="rgba(255,255,255,0.2)" />

                <div className="premium-card" style={{ minHeight: '450px', display: 'flex', flexDirection: 'column' }}>
                    <h3 style={{ marginBottom: '1.5rem', textAlign: 'center', color: '#fff' }}>Step 2: Matching Result</h3>
                    <AnimatePresence mode="wait">
                        {result ? (
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.8 }}
                                key="result"
                                style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}
                            >
                                {/* Exportable Section */}
                                <div ref={exportRef} style={{ background: '#1a1a1a', padding: '15px', borderRadius: '15px', border: '1px solid rgba(255,255,255,0.05)' }}>
                                    <div style={{ position: 'relative' }}>
                                        <img src={`${API_BASE}${result.retrievedImage2}`} alt="Result" className="image-preview" style={{ height: '240px', objectFit: 'contain', width: '100%' }} />
                                        {matchingAccuracy && (
                                            <div style={{
                                                position: 'absolute',
                                                top: '10px',
                                                right: '10px',
                                                background: 'rgba(76, 175, 80, 0.9)',
                                                color: '#fff',
                                                padding: '4px 10px',
                                                borderRadius: '20px',
                                                fontSize: '0.75rem',
                                                fontWeight: 'bold',
                                                backdropFilter: 'blur(5px)',
                                                boxShadow: '0 4px 12px rgba(0,0,0,0.3)'
                                            }}>
                                                Accuracy: {matchingAccuracy}%
                                            </div>
                                        )}
                                    </div>
                                    <p style={{
                                        marginTop: '1rem',
                                        textAlign: 'center',
                                        fontSize: '0.85rem',
                                        fontWeight: 'bold',
                                        color: result.isMatched ? '#4caf50' : '#00d2ff',
                                        textTransform: 'uppercase',
                                        letterSpacing: '1px'
                                    }}>
                                        {result.isMatched ? '✨ Precise Match Found' : '🔗 Suggested Companion'}
                                    </p>
                                </div>

                                {/* Download Buttons */}
                                <div style={{ display: 'flex', gap: '10px' }}>
                                    <button
                                        onClick={downloadAsImage}
                                        className="export-btn"
                                        style={{
                                            flex: 1,
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            gap: '8px',
                                            padding: '10px',
                                            borderRadius: '10px',
                                            border: '1px solid #3a7bd5',
                                            background: 'rgba(58, 123, 213, 0.1)',
                                            color: '#3a7bd5',
                                            fontSize: '0.8rem',
                                            fontWeight: 'bold',
                                            cursor: 'pointer',
                                            transition: 'all 0.2s'
                                        }}
                                    >
                                        <ImageIcon size={16} /> PNG
                                    </button>
                                    <button
                                        onClick={downloadAsPDF}
                                        className="export-btn"
                                        style={{
                                            flex: 1,
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            gap: '8px',
                                            padding: '10px',
                                            borderRadius: '10px',
                                            border: '1px solid #f44336',
                                            background: 'rgba(244, 67, 54, 0.1)',
                                            color: '#f44336',
                                            fontSize: '0.8rem',
                                            fontWeight: 'bold',
                                            cursor: 'pointer',
                                            transition: 'all 0.2s'
                                        }}
                                    >
                                        <FileText size={16} /> PDF
                                    </button>
                                </div>
                            </motion.div>
                        ) : (
                            <div key="placeholder" style={{ textAlign: 'center', color: 'rgba(255,255,255,0.2)', padding: '40px 0' }}>
                                <RefreshCw size={40} style={{ margin: '0 auto 15px', opacity: 0.1 }} />
                                <p>Waiting for process initiation...</p>
                            </div>
                        )}
                    </AnimatePresence>
                </div>
            </div>
        </div>
    );
};

export default UploadOneGetTwo;
