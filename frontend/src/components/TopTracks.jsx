import React, { useEffect, useState } from 'react';
import { Trophy, RefreshCw } from 'lucide-react';
import { getTopTracks } from '../services/api';

const TopTracks = () => {
    const [tracks, setTracks] = useState([]);
    const [loading, setLoading] = useState(false);

    const fetchTopTracks = async () => {
        setLoading(true);
        try {
            const data = await getTopTracks(5);
            if (data.success) {
                setTracks(data.tracks);
            }
        } catch (error) {
            console.error("Failed to fetch top tracks", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTopTracks();
        // Poll every minute for updates
        const interval = setInterval(fetchTopTracks, 60000);
        return () => clearInterval(interval);
    }, []);

    return (
        <div className="glass-panel p-6">
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold flex items-center gap-2 text-white">
                    <Trophy size={18} className="text-yellow-500" />
                    Trending
                </h3>
                <button
                    onClick={fetchTopTracks}
                    className={`text-gray-400 hover:text-white transition-colors ${loading ? 'animate-spin' : ''}`}
                >
                    <RefreshCw size={14} />
                </button>
            </div>

            <div className="space-y-3">
                {tracks.map((track, i) => (
                    <div key={track._id} className="flex items-center gap-3 group">
                        <div className={`
              w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold
              ${i === 0 ? 'bg-yellow-500/20 text-yellow-500' : 'bg-gray-800 text-gray-500'}
            `}>
                            {i + 1}
                        </div>

                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-gray-200 truncate group-hover:text-white transition-colors">
                                {track.title || track.filename}
                            </p>
                            <div className="w-full bg-gray-800 h-1 mt-1.5 rounded-full overflow-hidden">
                                <div
                                    className="h-full bg-cyan-500/50"
                                    style={{ width: `${Math.min((track.usageCount / (tracks[0]?.usageCount || 1)) * 100, 100)}%` }}
                                />
                            </div>
                        </div>

                        <span className="text-xs text-gray-500 font-mono">
                            {track.usageCount}
                        </span>
                    </div>
                ))}

                {tracks.length === 0 && !loading && (
                    <p className="text-sm text-gray-500 text-center py-4">No data yet</p>
                )}
            </div>
        </div>
    );
};

export default TopTracks;
