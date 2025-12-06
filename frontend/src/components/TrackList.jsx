import React from 'react';
import { Play, Clock, BarChart2 } from 'lucide-react';
import { motion } from 'framer-motion';

const TrackList = ({ tracks, onPlay, currentTrack, title = "Tracks" }) => {
    const formatTime = (seconds) => {
        if (!seconds) return '--:--';
        const min = Math.floor(seconds / 60);
        const sec = Math.floor(seconds % 60);
        return `${min}:${sec < 10 ? '0' : ''}${sec}`;
    };

    return (
        <div className="glass-panel p-6 h-full flex flex-col">
            <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                <span className="bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">
                    {title}
                </span>
                <span className="text-xs font-mono text-gray-500 bg-gray-800/50 px-2 py-1 rounded ml-auto">
                    {tracks.length} TRACKS
                </span>
            </h3>

            <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
                {tracks.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-48 text-gray-500 text-sm">
                        <p>No tracks found.</p>
                    </div>
                ) : (
                    <div className="space-y-2">
                        {tracks.map((track, i) => (
                            <motion.div
                                key={track._id || i}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: i * 0.05 }}
                                onClick={() => onPlay(track)}
                                className={`group p-3 rounded-lg flex items-center gap-4 cursor-pointer transition-all border border-transparent ${currentTrack?._id === track._id
                                        ? 'bg-cyan-900/20 border-cyan-500/30'
                                        : 'hover:bg-white/5 hover:border-white/10'
                                    }`}
                            >
                                <div className="w-8 h-8 rounded bg-gray-800 flex items-center justify-center text-gray-400 group-hover:text-white transition-colors">
                                    {currentTrack?._id === track._id ? (
                                        <BarChart2 size={16} className="text-cyan-400 animate-pulse" />
                                    ) : (
                                        <span className="text-xs font-mono group-hover:hidden">{i + 1}</span>
                                    )}
                                    <Play size={14} className="hidden group-hover:block" fill="currentColor" />
                                </div>

                                <div className="flex-1 min-w-0">
                                    <h4 className={`text-sm font-medium truncate ${currentTrack?._id === track._id ? 'text-cyan-300' : 'text-gray-200'
                                        }`}>
                                        {track.title || track.filename}
                                    </h4>
                                    <p className="text-xs text-gray-500 truncate">
                                        {track.artist || 'Unknown Artist'}
                                    </p>
                                </div>

                                <div className="flex items-center gap-1 text-xs text-gray-500 font-mono">
                                    <Clock size={12} />
                                    <span>{formatTime(track.duration)}</span>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default TrackList;
