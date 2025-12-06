import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { getTracks, generatePlaylist } from './services/api';
import AudioPlayer from './components/AudioPlayer';
import MoodPrompt from './components/MoodPrompt';
import TrackList from './components/TrackList';
import UploadSection from './components/UploadSection';
import TopTracks from './components/TopTracks';
import { Disc } from 'lucide-react';

function App() {
  const [activeTab, setActiveTab] = useState('library'); // 'library' or 'playlist'
  const [allTracks, setAllTracks] = useState([]);
  const [playlistTracks, setPlaylistTracks] = useState([]);
  const [currentTrack, setCurrentTrack] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedMood, setGeneratedMood] = useState('');

  const fetchAllTracks = async () => {
    try {
      const data = await getTracks();
      if (data.success) {
        setAllTracks(data.tracks);
      }
    } catch (error) {
      console.error("Failed to fetch tracks", error);
    }
  };

  useEffect(() => {
    fetchAllTracks();
  }, []);

  const handleGeneratePlaylist = async (prompt) => {
    setIsGenerating(true);
    try {
      const data = await generatePlaylist(prompt);
      if (data.success) {
        // Map playlist items to full track objects
        const mappedTracks = data.playlist.tracks.map(item => item.trackId);
        setPlaylistTracks(mappedTracks);
        setGeneratedMood(prompt);
        setActiveTab('playlist');

        // Auto play first track
        if (mappedTracks.length > 0) {
          setCurrentTrack(mappedTracks[0]);
        }
      }
    } catch (error) {
      console.error("Generation failed", error);
      alert("Failed to generate playlist. Ensure you have uploaded tracks.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleNext = () => {
    const list = activeTab === 'playlist' ? playlistTracks : allTracks;
    const currentIndex = list.findIndex(t => t._id === currentTrack?._id);
    if (currentIndex !== -1 && currentIndex < list.length - 1) {
      setCurrentTrack(list[currentIndex + 1]);
    }
  };

  const handlePrev = () => {
    const list = activeTab === 'playlist' ? playlistTracks : allTracks;
    const currentIndex = list.findIndex(t => t._id === currentTrack?._id);
    if (currentIndex > 0) {
      setCurrentTrack(list[currentIndex - 1]);
    }
  };

  return (
    <div className="h-screen w-screen bg-black text-white overflow-hidden flex flex-col relative font-sans selection:bg-cyan-500/30">
      {/* Background */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-purple-900/10 blur-[100px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-cyan-900/10 blur-[100px]" />
      </div>

      {/* Compact Header */}
      <header className="flex flex-col items-center justify-center py-2 z-10 relative shrink-0 border-b border-white/5 bg-black/40 backdrop-blur-md">
        <div className="flex flex-col items-center gap-1 group cursor-default">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-tr from-cyan-500 to-blue-600 p-1.5 rounded-lg shadow-lg shadow-cyan-500/20">
              <Disc size={20} className="animate-spin-slow text-white" />
            </div>
            <h1 className="text-2xl font-display font-black tracking-widest leading-none bg-clip-text text-transparent bg-gradient-to-r from-cyan-300 via-white to-purple-400">
              MOODDJ
            </h1>
          </div>
          <div className="text-[8px] font-bold tracking-[0.3em] text-cyan-400 uppercase font-sans flex items-center gap-2">
            <span className="w-1 h-1 bg-green-500 rounded-full animate-pulse"></span>
            AI PHONK ENGINE
          </div>
        </div>
      </header>

      {/* Main Grid - Compact */}
      <main className="flex-1 w-full max-w-[1920px] mx-auto p-4 grid grid-cols-1 lg:grid-cols-12 gap-4 z-10 overflow-hidden min-h-0">

        {/* Left Column: Player & Mood (7 cols) */}
        <div className="lg:col-span-7 flex flex-col gap-4 h-full overflow-hidden min-h-0">
          <div className="flex-shrink-0">
            <AudioPlayer
              currentTrack={currentTrack}
              onNext={handleNext}
              onPrev={handlePrev}
            />
          </div>

          <div className="flex-shrink-0">
            <MoodPrompt
              onGenerate={handleGeneratePlaylist}
              isGenerating={isGenerating}
            />
          </div>

          {/* Visualizer - Flex to fill remaining space */}
          <div className="flex-1 glass-panel p-4 flex flex-col justify-end relative overflow-hidden min-h-[60px] border border-cyan-500/10 bg-gradient-to-b from-black/0 to-cyan-900/5">
            <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-10"></div>
            <div className="flex items-end gap-1 h-full max-h-32 w-full justify-center px-4 opacity-60">
              {[...Array(40)].map((_, i) => (
                <motion.div
                  key={i}
                  className="flex-1 bg-cyan-400 rounded-t-[1px] shadow-[0_0_5px_rgba(34,211,238,0.3)]"
                  animate={{
                    height: [
                      Math.max(5, Math.random() * 80) + "%",
                      Math.max(5, Math.random() * 80) + "%"
                    ]
                  }}
                  transition={{
                    duration: 0.3,
                    repeat: Infinity,
                    repeatType: "mirror",
                    ease: "linear",
                    delay: i * 0.01
                  }}
                />
              ))}
            </div>
            <p className="absolute top-2 right-2 font-mono text-[8px] text-cyan-500/50 tracking-widest">VISUALIZER</p>
          </div>
        </div>

        {/* Right Column: Library & Stats (5 cols) */}
        <div className="lg:col-span-5 flex flex-col gap-4 h-full overflow-hidden min-h-0">
          {/* Compact Tabs */}
          <div className="flex p-1 bg-black/40 rounded-lg border border-white/5 backdrop-blur-md shrink-0">
            <button
              onClick={() => setActiveTab('library')}
              className={`flex-1 py-1.5 text-xs font-bold tracking-wide rounded transition-all ${activeTab === 'library'
                ? 'bg-gray-800 text-white border border-white/10'
                : 'text-gray-500 hover:text-white'
                }`}
            >
              LIBRARY
            </button>
            <button
              onClick={() => setActiveTab('playlist')}
              className={`flex-1 py-1.5 text-xs font-bold tracking-wide rounded transition-all ${activeTab === 'playlist'
                ? 'bg-gradient-to-r from-indigo-900 to-purple-900 text-white border border-white/10'
                : 'text-gray-500 hover:text-white'
                }`}
            >
              MIX
            </button>
          </div>

          {/* Track List Panel - Flex 2 to take most space */}
          <div className="flex-[2] min-h-0 flex flex-col gap-4 overflow-hidden bg-black/20 rounded-xl border border-white/5 relative">
            {activeTab === 'library' ? (
              <div className="absolute inset-0 overflow-y-auto custom-scrollbar p-2">
                <TrackList
                  title="TRACKS"
                  tracks={allTracks}
                  currentTrack={currentTrack}
                  onPlay={setCurrentTrack}
                />
              </div>
            ) : (
              <div className="absolute inset-0 overflow-y-auto custom-scrollbar p-2">
                <TrackList
                  title={`MIX: ${generatedMood?.toUpperCase() || ''}`}
                  tracks={playlistTracks}
                  currentTrack={currentTrack}
                  onPlay={setCurrentTrack}
                />
              </div>
            )}
          </div>

          {/* Upload Section - Reduced height */}
          <div className="h-[120px] flex-shrink-0">
            <UploadSection onUploadSuccess={fetchAllTracks} />
          </div>

          {/* Top Tracks - Hidden on small screens or very compact */}
          <div className="h-[100px] flex-shrink-0 hidden xl:block">
            <TopTracks />
          </div>
        </div>

      </main>
    </div>
  );
}

export default App;
