import React, { useRef, useState, useEffect } from 'react';
import { Play, Pause, SkipBack, SkipForward } from 'lucide-react';
import { motion } from 'framer-motion';

const AudioPlayer = ({ currentTrack, onNext, onPrev }) => {
    const audioRef = useRef(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [progress, setProgress] = useState(0);
    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(0);

    useEffect(() => {
        if (currentTrack && audioRef.current) {
            audioRef.current.play().catch(e => console.log("Autoplay prevented", e));
            setIsPlaying(true);
        }
    }, [currentTrack]);

    const togglePlay = () => {
        if (audioRef.current) {
            if (isPlaying) {
                audioRef.current.pause();
            } else {
                audioRef.current.play();
            }
            setIsPlaying(!isPlaying);
        }
    };

    const handleTimeUpdate = () => {
        const current = audioRef.current.currentTime;
        const dur = audioRef.current.duration;
        setCurrentTime(current);
        setDuration(dur);
        setProgress((current / dur) * 100);
    };

    const handleSeek = (e) => {
        const width = e.currentTarget.clientWidth;
        const clickX = e.nativeEvent.offsetX;
        const seekTime = (clickX / width) * audioRef.current.duration;
        audioRef.current.currentTime = seekTime;
    };

    const formatTime = (time) => {
        if (isNaN(time)) return '0:00';
        const minutes = Math.floor(time / 60);
        const seconds = Math.floor(time % 60);
        return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
    };

    return (
        <div className="glass-panel p-5 w-full relative overflow-hidden group border border-cyan-500/20 shadow-[0_0_30px_rgba(0,0,0,0.5)] bg-black/40 backdrop-blur-2xl rounded-2xl">
            {/* Decorative Elements */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1/2 h-[1px] bg-gradient-to-r from-transparent via-cyan-500 to-transparent opacity-50" />
            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1/2 h-[1px] bg-gradient-to-r from-transparent via-purple-500 to-transparent opacity-50" />

            <div className="flex flex-col items-center relative z-10">

                {/* Track Info - Compact */}
                <div className="text-center mb-4 w-full">
                    <motion.h2
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        key={currentTrack?._id}
                        className="text-2xl md:text-3xl font-display font-bold text-white tracking-wider mb-1 drop-shadow-[0_0_10px_rgba(255,255,255,0.3)] truncate px-4"
                    >
                        {currentTrack?.title || 'SELECT TRACK'}
                    </motion.h2>
                    <motion.p
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        key={`artist-${currentTrack?._id}`}
                        className="text-cyan-400 font-mono text-xs tracking-[0.2em] uppercase"
                    >
                        {currentTrack?.artist || 'WAITING...'}
                    </motion.p>
                </div>

                {/* Futuristic Controls - Compact */}
                <div className="flex items-center gap-6 mb-4">
                    <motion.button
                        whileHover={{ scale: 1.1, color: '#fff' }}
                        whileTap={{ scale: 0.9 }}
                        onClick={onPrev}
                        className="text-gray-400 hover:text-cyan-400 transition-colors p-1"
                    >
                        <SkipBack size={24} />
                    </motion.button>

                    <motion.button
                        whileHover={{ scale: 1.05, boxShadow: "0 0 20px rgba(6,182,212,0.4)" }}
                        whileTap={{ scale: 0.95 }}
                        onClick={togglePlay}
                        disabled={!currentTrack}
                        className={`
              w-16 h-16 rounded-full flex items-center justify-center
              bg-gradient-to-br from-black via-gray-900 to-black
              border-2 ${isPlaying ? 'border-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.3)]' : 'border-gray-700'}
              text-white relative group transition-all duration-300
            `}
                    >
                        {/* Spinner ring */}
                        {isPlaying && (
                            <div className="absolute inset-[-3px] rounded-full border-2 border-transparent border-t-cyan-500 border-r-purple-500 animate-spin" />
                        )}

                        {isPlaying ? (
                            <Pause size={24} fill="currentColor" className="text-cyan-400" />
                        ) : (
                            <Play size={24} fill="currentColor" className="ml-1 text-gray-400 group-hover:text-cyan-400 transition-colors" />
                        )}
                    </motion.button>

                    <motion.button
                        whileHover={{ scale: 1.1, color: '#fff' }}
                        whileTap={{ scale: 0.9 }}
                        onClick={onNext}
                        className="text-gray-400 hover:text-cyan-400 transition-colors p-1"
                    >
                        <SkipForward size={24} />
                    </motion.button>
                </div>

                {/* Progress Display - Compact */}
                <div className="w-full flex items-center gap-3 font-mono text-[10px] text-cyan-500/70">
                    <span className="w-8 text-right">{formatTime(currentTime)}</span>

                    <div
                        className="flex-1 h-6 bg-black/40 border border-white/10 rounded-sm relative cursor-pointer overflow-hidden group/bar"
                        onClick={handleSeek}
                    >
                        {/* Grid background */}
                        <div className="absolute inset-0 bg-[linear-gradient(90deg,transparent_2px,rgba(0,0,0,0.8)_2px)] bg-[length:4px_100%]" />

                        {/* Progress Fill */}
                        <motion.div
                            className="h-full bg-gradient-to-r from-cyan-600 to-purple-600 relative"
                            style={{ width: `${progress}%` }}
                            layoutId="progressBar"
                        >
                            <div className="absolute right-0 top-0 bottom-0 w-[1px] bg-white shadow-[0_0_8px_#fff]" />
                        </motion.div>

                        {/* Hover Glow */}
                        <div className="absolute inset-0 bg-white/5 opacity-0 group-hover/bar:opacity-100 transition-opacity pointer-events-none" />
                    </div>

                    <span className="w-8">{formatTime(duration)}</span>
                </div>
            </div>

            {/* Hidden Audio Element */}
            <audio
                ref={audioRef}
                src={currentTrack ? `http://localhost:5000/api/tracks/${currentTrack._id}/stream` : ''}
                onTimeUpdate={handleTimeUpdate}
                onEnded={onNext}
            />
        </div>
    );
};

export default AudioPlayer;
