import axios from 'axios';

const inputUrl = 'http://localhost:5000/api';

const api = axios.create({
    baseURL: inputUrl,
    headers: {
        'Content-Type': 'application/json',
    },
});

export const uploadTrack = async (file, onProgress) => {
    const formData = new FormData();
    formData.append('file', file);

    const response = await api.post('/tracks/upload', formData, {
        headers: {
            'Content-Type': 'multipart/form-data',
        },
        onUploadProgress: (progressEvent) => {
            const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
            if (onProgress) onProgress(percentCompleted);
        },
    });
    return response.data;
};

export const getTracks = async () => {
    const response = await api.get('/tracks');
    return response.data;
};

export const generatePlaylist = async (moodPrompt) => {
    const response = await api.post('/playlists/generate', { moodPrompt });
    return response.data;
};

export const getTopTracks = async (limit = 10) => {
    const response = await api.get(`/stats/top-tracks?limit=${limit}`);
    return response.data;
};

export const getTrackStreamUrl = (trackId) => {
    return `${inputUrl}/tracks/${trackId}/stream`;
};

export default api;
