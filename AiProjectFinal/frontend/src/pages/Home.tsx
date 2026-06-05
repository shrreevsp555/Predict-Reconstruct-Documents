import { useEffect } from 'react';
import { useImageStore } from '../store/useImageStore';
import { motion } from 'framer-motion';

const Home = () => {
    const { images, recognitions, fetchImages, fetchRecognitions, loading } = useImageStore();

    useEffect(() => {
        fetchImages();
        fetchRecognitions();
    }, [fetchImages, fetchRecognitions]);

    const API_BASE = 'http://localhost:5000/';

    return (
        <div style={{ padding: '2rem' }}>
            <header style={{ marginTop: '100px', textAlign: 'center', marginBottom: '4rem' }}>
                <h1 className="gradient-text" style={{ fontSize: '3.5rem', marginBottom: '0.5rem' }}>Your Gallery</h1>
                <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '1.1rem' }}>Manage your image flows and AI recognition history</p>
            </header>

            {loading && !images.length && !recognitions.length ? (
                <div style={{ textAlign: 'center', marginTop: '3rem', color: '#fff' }}>Loading your content...</div>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4rem' }}>

                    {/* SECTION 1: Image Flows */}
                    {/* <section>
                        <h2 style={{ color: '#fff', borderLeft: '4px solid #00d2ff', paddingLeft: '15px', marginBottom: '1.5rem', fontSize: '1.5rem' }}>Your Image Flows</h2>
                        <div className="grid-container">
                            {images.map((pair, index) => (
                                <motion.div
                                    key={pair._id}
                                    initial={{ opacity: 0, scale: 0.95 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    transition={{ delay: index * 0.05 }}
                                    className="premium-card"
                                >
                                    <div style={{ display: 'flex', gap: '10px', flexDirection: 'column' }}>
                                        <div style={{ display: 'flex', gap: '10px' }}>
                                            <div style={{ flex: 1 }}>
                                                <p style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.4)', marginBottom: '5px', textTransform: 'uppercase' }}>Image 1</p>
                                                <img src={`${API_BASE}${pair.image1}`} alt="Image 1" className="image-preview" style={{ borderRadius: '10px' }} />
                                            </div>
                                            <div style={{ flex: 1 }}>
                                                <p style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.4)', marginBottom: '5px', textTransform: 'uppercase' }}>Image 2</p>
                                                <img src={`${API_BASE}${pair.image2}`} alt="Image 2" className="image-preview" style={{ borderRadius: '10px' }} />
                                            </div>
                                        </div>
                                        <div style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                                            <p style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.3)' }}>
                                                📅 {new Date(pair.uploadedAt).toLocaleString()}
                                            </p>
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    </section> */}

                    {/* SECTION 2: AI Recognition History */}
                    <section>
                        <h2 style={{ color: '#fff', borderLeft: '4px solid #3a7bd5', paddingLeft: '15px', marginBottom: '1.5rem', fontSize: '1.5rem' }}>AI Analysis History</h2>
                        <div className="grid-container">
                            {recognitions.map((item, index) => (
                                <motion.div
                                    key={item._id}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: index * 0.05 }}
                                    className="premium-card"
                                    style={{ background: 'rgba(255, 255, 255, 0.03)', border: '1px solid rgba(255, 255, 255, 0.08)' }}
                                >
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                                        <div style={{ textAlign: 'center', background: 'rgba(0,0,0,0.2)', borderRadius: '15px', padding: '10px' }}>
                                            <img
                                                src={`${API_BASE}${item.imagePath}`}
                                                alt="Source"
                                                style={{ width: '100%', maxHeight: '180px', objectFit: 'contain', borderRadius: '10px' }}
                                            />
                                        </div>

                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                            <div>
                                                <h4 style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.7rem', margin: '0 0 5px 0', textTransform: 'uppercase' }}>Detected (ENG):</h4>
                                                <p style={{ color: '#fff', fontSize: '0.9rem', margin: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                                    {item.detectedText}
                                                </p>
                                            </div>

                                            <div style={{ background: 'rgba(0, 210, 255, 0.05)', padding: '10px', borderRadius: '8px', borderLeft: '3px solid #00d2ff' }}>
                                                <h4 style={{ color: '#00d2ff', fontSize: '0.7rem', margin: '0 0 5px 0', textTransform: 'uppercase' }}>Translation ({item.targetLanguage.toUpperCase()}):</h4>
                                                <p style={{ color: '#fff', fontSize: '1rem', fontWeight: 'bold', margin: 0 }}>
                                                    {item.translatedText}
                                                </p>
                                            </div>
                                        </div>

                                        <div style={{ marginTop: 'auto', paddingTop: '10px', borderTop: '1px solid rgba(255,255,255,0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                            <span style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.3)' }}>
                                                🕒 {new Date(item.createdAt).toLocaleDateString()}
                                            </span>
                                            <div style={{ display: 'flex', gap: '5px', alignItems: 'center' }}>
                                                {item.predictionLevel && (
                                                    <span style={{
                                                        fontSize: '0.65rem',
                                                        padding: '2px 8px',
                                                        background: item.predictionLevel === 'High' ? 'rgba(76, 175, 80, 0.2)' :
                                                            item.predictionLevel === 'Medium' ? 'rgba(255, 152, 0, 0.2)' :
                                                                'rgba(244, 67, 54, 0.2)',
                                                        borderRadius: '10px',
                                                        color: item.predictionLevel === 'High' ? '#4caf50' :
                                                            item.predictionLevel === 'Medium' ? '#ff9800' :
                                                                '#f44336',
                                                        fontWeight: 'bold',
                                                        border: `1px solid ${item.predictionLevel === 'High' ? 'rgba(76, 175, 80, 0.3)' :
                                                                item.predictionLevel === 'Medium' ? 'rgba(255, 152, 0, 0.3)' :
                                                                    'rgba(244, 67, 54, 0.3)'
                                                            }`
                                                    }}>
                                                        {item.predictionLevel} {item.confidence ? `(${Math.round(item.confidence)}%)` : ''}
                                                    </span>
                                                )}
                                                {!item.predictionLevel && (
                                                    <span style={{ fontSize: '0.65rem', padding: '2px 8px', background: 'rgba(255,255,255,0.1)', borderRadius: '10px', color: 'rgba(255,255,255,0.5)' }}>
                                                        OCR Result
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    </section>

                </div>
            )}
        </div>
    );
};

export default Home;
