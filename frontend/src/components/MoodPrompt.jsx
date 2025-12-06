import React, { useState } from 'react';
import { Sparkles, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';

const MoodPrompt = ({ onGenerate, isGenerating }) => {
    const [prompt, setPrompt] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
        if (prompt.trim()) {
            onGenerate(prompt);
        }
    };

    const suggestions = [
        "Cyberpunk city drive",
        "Calm focus for coding",
        "Energetic workout",
        "Late night jazz",
        "Space wave relaxation"
    ];


    return (
        <div className="glass-panel p-4 w-full border-l-2 border-l-purple-500">
            <div className="flex items-center gap-2 mb-2">
                <Sparkles className="text-purple-400" size={16} />
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">AI Mood Mixer</h3>
            </div>

            <form onSubmit={handleSubmit} className="relative">
                <input
                    type="text"
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="Describe your vibe..."
                    className="w-full bg-black/40 border border-gray-700/50 rounded-lg px-4 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-all font-light"
                    disabled={isGenerating}
                />
                <button
                    type="submit"
                    disabled={!prompt.trim() || isGenerating}
                    className="absolute right-1 top-1 bottom-1 bg-gradient-to-r from-purple-600 to-pink-600 text-white px-4 rounded font-medium text-xs hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center gap-2"
                >
                    {isGenerating ? (
                        <>
                            <Loader2 className="animate-spin" size={14} />
                            <span>...</span>
                        </>
                    ) : (
                        'Generate'
                    )}
                </button>
            </form>

            <div className="mt-2 flex flex-wrap gap-1.5">
                {suggestions.map((s, i) => (
                    <motion.button
                        key={i}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => setPrompt(s)}
                        className="text-[10px] px-2 py-1 rounded-full border border-gray-800 bg-gray-900/50 text-gray-400 hover:text-white hover:border-purple-500/30 transition-colors"
                    >
                        {s}
                    </motion.button>
                ))}
            </div>
        </div>
    );
};

export default MoodPrompt;
