import { create } from 'zustand';
import axios from 'axios';

interface ImagePair {
    _id: string;
    image1: string;
    image2: string;
    uploadedAt: string;
}

interface Recognition {
    _id: string;
    imagePath: string;
    originalName: string;
    detectedText: string;
    translatedText: string;
    targetLanguage: string;
    confidence?: number;
    predictionLevel?: string;
    createdAt: string;
}

interface ImageState {
    images: ImagePair[];
    recognitions: Recognition[];
    loading: boolean;
    error: string | null;
    fetchImages: () => Promise<void>;
    fetchRecognitions: () => Promise<void>;
    uploadBoth: (image1: File, image2: File) => Promise<void>;
    uploadOne: (image1: File) => Promise<any>;
}

const API_URL = 'http://localhost:5000/api/images';

export const useImageStore = create<ImageState>((set) => ({
    images: [],
    recognitions: [],
    loading: false,
    error: null,

    fetchImages: async () => {
        set({ loading: true });
        try {
            const response = await axios.get(`${API_URL}/all`);
            set({ images: response.data, loading: false });
        } catch (err: any) {
            set({ error: err.message, loading: false });
        }
    },

    fetchRecognitions: async () => {
        set({ loading: true });
        try {
            const response = await axios.get(`${API_URL}/all-recognition`);
            set({ recognitions: response.data, loading: false });
        } catch (err: any) {
            set({ error: err.message, loading: false });
        }
    },

    uploadBoth: async (image1: File, image2: File) => {
        set({ loading: true });
        try {
            const formData = new FormData();
            formData.append('image1', image1);
            formData.append('image2', image2);
            await axios.post(`${API_URL}/upload-both`, formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });
            set({ loading: false });
        } catch (err: any) {
            set({ error: err.message, loading: false });
            throw err;
        }
    },

    uploadOne: async (image1: File) => {
        set({ loading: true });
        try {
            const formData = new FormData();
            formData.append('image1', image1);
            const response = await axios.post(`${API_URL}/upload-one`, formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });
            set({ loading: false });
            return response.data;
        } catch (err: any) {
            set({ error: err.message, loading: false });
            throw err;
        }
    },
}));
