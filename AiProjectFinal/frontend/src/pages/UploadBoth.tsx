import React, { useState } from 'react';
import { useImageStore } from '../store/useImageStore';
import { motion } from 'framer-motion';
import { Upload, X, CheckCircle } from 'lucide-react';

const UploadBoth = () => {
    const [img1, setImg1] = useState<File | null>(null);
    const [img2, setImg2] = useState<File | null>(null);
    const [preview1, setPreview1] = useState<string | null>(null);
    const [preview2, setPreview2] = useState<string | null>(null);
    const { uploadBoth, loading } = useImageStore();
    const [success, setSuccess] = useState(false);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, setFile: any, setPreview: any) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            setFile(file);
            setPreview(URL.createObjectURL(file));
            setSuccess(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!img1 || !img2) return;

        try {
            await uploadBoth(img1, img2);
            setSuccess(true);
            setImg1(null);
            setImg2(null);
            setPreview1(null);
            setPreview2(null);
        } catch (err) {
            console.error(err);
        }
    };

    return (
        <div style={{ maxWidth: '800px', margin: '120px auto', padding: '0 2rem' }}>
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="premium-card"
            >
                <h2 className="gradient-text" style={{ fontSize: '2rem', marginBottom: '2rem', textAlign: 'center' }}>
                    Upload New Image Pair
                </h2>

                {success && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        style={{ background: 'rgba(34, 197, 94, 0.1)', border: '1px solid #22c55e', borderRadius: '12px', padding: '1rem', marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '10px' }}
                    >
                        <CheckCircle color="#22c55e" />
                        <span style={{ color: '#22c55e' }}>Upload successful! Both images saved.</span>
                    </motion.div>
                )}

                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                    <div style={{ display: 'flex', gap: '2rem' }}>
                        <div style={{ flex: 1 }}>
                            <label style={{ display: 'block', marginBottom: '10px', fontWeight: 500 }}>Image 1</label>
                            {preview1 ? (
                                <div style={{ position: 'relative' }}>
                                    <img src={preview1} alt="Preview 1" className="image-preview" style={{ height: '200px' }} />
                                    <button
                                        type="button"
                                        onClick={() => { setImg1(null); setPreview1(null); }}
                                        style={{ position: 'absolute', top: '10px', right: '10px', background: 'rgba(0,0,0,0.5)', border: 'none', borderRadius: '50%', padding: '5px', cursor: 'pointer' }}
                                    >
                                        <X size={16} color="white" />
                                    </button>
                                </div>
                            ) : (
                                <label className="upload-area" style={{ display: 'block' }}>
                                    <Upload style={{ margin: '0 auto 10px' }} />
                                    <p style={{ fontSize: '0.9rem' }}>Select Image 1</p>
                                    <input type="file" hidden accept="image/*" onChange={(e) => handleFileChange(e, setImg1, setPreview1)} />
                                </label>
                            )}
                        </div>

                        <div style={{ flex: 1 }}>
                            <label style={{ display: 'block', marginBottom: '10px', fontWeight: 500 }}>Image 2</label>
                            {preview2 ? (
                                <div style={{ position: 'relative' }}>
                                    <img src={preview2} alt="Preview 2" className="image-preview" style={{ height: '200px' }} />
                                    <button
                                        type="button"
                                        onClick={() => { setImg2(null); setPreview2(null); }}
                                        style={{ position: 'absolute', top: '10px', right: '10px', background: 'rgba(0,0,0,0.5)', border: 'none', borderRadius: '50%', padding: '5px', cursor: 'pointer' }}
                                    >
                                        <X size={16} color="white" />
                                    </button>
                                </div>
                            ) : (
                                <label className="upload-area" style={{ display: 'block' }}>
                                    <Upload style={{ margin: '0 auto 10px' }} />
                                    <p style={{ fontSize: '0.9rem' }}>Select Image 2</p>
                                    <input type="file" hidden accept="image/*" onChange={(e) => handleFileChange(e, setImg2, setPreview2)} />
                                </label>
                            )}
                        </div>
                    </div>

                    <button
                        type="submit"
                        className="premium-button"
                        disabled={!img1 || !img2 || loading}
                        style={{ alignSelf: 'center', minWidth: '200px' }}
                    >
                        {loading ? 'Uploading...' : 'Upload Both Now'}
                    </button>
                </form>
            </motion.div>
        </div>
    );
};

export default UploadBoth;
