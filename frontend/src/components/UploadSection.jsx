import React, { useRef, useState } from 'react';
import { Upload, X, CheckCircle, Music } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { uploadTrack } from '../services/api';

const UploadSection = ({ onUploadSuccess }) => {
    const [isDragging, setIsDragging] = useState(false);
    const [uploadingFiles, setUploadingFiles] = useState([]);
    const fileInputRef = useRef(null);

    const handleDragOver = (e) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = () => {
        setIsDragging(false);
    };

    const processFiles = async (files) => {
        const validFiles = Array.from(files).filter(file => file.type.startsWith('audio/'));

        if (validFiles.length === 0) return;

        // Create queue items
        const newUploads = validFiles.map(file => ({
            file,
            id: Math.random().toString(36).substr(2, 9),
            name: file.name,
            progress: 0,
            status: 'pending' // pending, uploading, success, error
        }));

        setUploadingFiles(prev => [...prev, ...newUploads]);

        // Process uploads
        for (const item of newUploads) {
            updateFileStatus(item.id, 'uploading', 0);
            try {
                await uploadTrack(item.file, (progress) => {
                    updateFileStatus(item.id, 'uploading', progress);
                });
                updateFileStatus(item.id, 'success', 100);
                if (onUploadSuccess) onUploadSuccess(); // Trigger refresh
            } catch (error) {
                console.error("Upload failed", error);
                updateFileStatus(item.id, 'error', 0);
            }
        }
    };

    const updateFileStatus = (id, status, progress) => {
        setUploadingFiles(prev =>
            prev.map(item => item.id === id ? { ...item, status, progress } : item)
        );
    };

    const handleDrop = (e) => {
        e.preventDefault();
        setIsDragging(false);
        processFiles(e.dataTransfer.files);
    };

    const handleFileSelect = (e) => {
        processFiles(e.target.files);
    };

    return (
        <div className="glass-panel p-3 h-full flex flex-row gap-4 items-center relative overflow-hidden">

            {/* Compact Drop Zone */}
            <div
                className={`flex-1 h-full border border-dashed rounded-lg flex items-center justify-center gap-3 cursor-pointer transition-all ${isDragging
                    ? 'border-cyan-400 bg-cyan-400/10'
                    : 'border-white/10 hover:border-white/30 hover:bg-white/5'
                    }`}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
            >
                <div className="w-10 h-10 rounded-full bg-cyan-500/10 flex items-center justify-center shrink-0">
                    <Upload size={18} className="text-cyan-400" />
                </div>
                <div className="text-left overflow-hidden">
                    <p className="text-xs font-bold text-gray-300">Upload Tracks</p>
                    <p className="text-[10px] text-gray-500 truncate">Drop MP3/WAV or click</p>
                </div>
                <input
                    type="file"
                    ref={fileInputRef}
                    className="hidden"
                    multiple
                    accept="audio/*"
                    onChange={handleFileSelect}
                />
            </div>

            {/* Upload Status / Mini List */}
            {uploadingFiles.length > 0 && (
                <div className="w-[40%] h-full overflow-y-auto custom-scrollbar pr-1 space-y-2">
                    <AnimatePresence>
                        {uploadingFiles.slice().reverse().map((file) => (
                            <motion.div
                                key={file.id}
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                className="bg-black/40 rounded p-1.5 flex items-center gap-2 relative overflow-hidden border border-white/5"
                            >
                                <div
                                    className="absolute left-0 top-0 bottom-0 bg-cyan-500/20 transition-all duration-300"
                                    style={{ width: `${file.progress}%` }}
                                />
                                <div className="z-10 bg-gray-900 p-1 rounded-full shrink-0">
                                    {file.status === 'success' ? (
                                        <CheckCircle size={10} className="text-green-500" />
                                    ) : file.status === 'error' ? (
                                        <X size={10} className="text-red-500" />
                                    ) : (
                                        <Music size={10} className="text-cyan-400" />
                                    )}
                                </div>
                                <span className="text-[10px] truncate text-gray-300 flex-1 z-10">{file.name}</span>
                            </motion.div>
                        ))}
                    </AnimatePresence>
                </div>
            )}
        </div>
    );
};

export default UploadSection;
