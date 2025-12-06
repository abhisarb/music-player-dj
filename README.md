# 🎵 Music Mood DJ - AI Phonk Engine

Music Mood DJ is a futuristic, AI-powered music player and playlist generator. Built with a cyberpunk aesthetic, it allows users to upload tracks and generate mood-based mixes using Gemini AI.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Stack](https://img.shields.io/badge/stack-MERN-green.svg)

## ✨ Features

*   **AI Mood Mixer**: Generate playlists based on vague prompts (e.g., "Neon rain in Tokyo", "Late night coding") using Gemini AI.
*   **Futuristic UI**: Glassmorphism design, neon glows, and smooth Framer Motion animations.
*   **Local Library**: Upload and manage your own MP3/WAV files.
*   **Smart Player**: Custom audio player with visualizer effects and seamless playback.
*   **Stats Dashboard**: Track top-played songs globally.
*   **Responsive Design**: Optimized for single-screen experience (no scrolling required).

## 🛠️ Tech Stack

**Frontend:**
*   React + Vite
*   Tailwind CSS (Styling)
*   Framer Motion (Animations)
*   Lucide React (Icons)

**Backend:**
*   Node.js & Express
*   MongoDB (Database)
*   Redis (Caching for stats)
*   Google Gemini API (AI Intelligence)
*   Multer (File Uploads)

## 🚀 Getting Started

### Prerequisites
*   Node.js (v18+)
*   MongoDB (Local or Atlas URL)
*   Redis (Optional, for caching stats)
*   **Gemini API Key** (Get one from Google AI Studio)

### 1. Clone the Repository
```bash
git clone https://github.com/abhisarb/music-player-dj.git
cd music-player-dj
```

### 2. Backend Setup
Navigate to the backend folder and install dependencies:
```bash
cd backend
npm install
```

Create a `.env` file in the `backend` directory:
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/music_mood_dj
REDIS_URL=redis://localhost:6379
GEMINI_API_KEY=your_gemini_api_key_here
```

Start the server:
```bash
npm start
```
*Server runs on port 5000.*

### 3. Frontend Setup
Open a new terminal, navigate to the frontend folder:
```bash
cd frontend
npm install
```

Start the development server:
```bash
npm run dev
```
*Frontend runs on http://localhost:5173*

## 📖 Usage

1.  **Upload Music**: Use the upload section to add MP3/WAV files to your library.
2.  **Play Tracks**: Click any track from the library to start listening.
3.  **Generate Mix**: Enter a prompt like "High energy workout" in the Mood Mixer. The AI will select the best matching tracks from your library.
4.  **View Stats**: See trending tracks on the right panel.

## 🤝 Contributing

Contributions are welcome! Please fork the repository and submit a pull request.

## 📄 License

This project is licensed under the MIT License.
