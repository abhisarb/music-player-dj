import { GoogleGenerativeAI } from '@google/generative-ai';

let genAI = null;
let model = null;

const initGemini = () => {
    try {
        if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'your_gemini_api_key_here') {
            console.warn('⚠️  GEMINI_API_KEY not configured. Playlist generation will use fallback.');
            return;
        }

        genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
        model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
        console.log('✅ Gemini AI Initialized');
    } catch (error) {
        console.error('❌ Gemini Initialization Error:', error.message);
    }
};

const getGeminiModel = () => model;

export { initGemini, getGeminiModel };
