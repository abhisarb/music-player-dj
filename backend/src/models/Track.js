import mongoose from 'mongoose';

const trackSchema = new mongoose.Schema({
    filename: {
        type: String,
        required: true,
    },
    storedFilename: {
        type: String,
        required: true,
        unique: true,
    },
    filepath: {
        type: String,
        required: true,
    },
    title: {
        type: String,
        default: '',
    },
    artist: {
        type: String,
        default: '',
    },
    duration: {
        type: Number,
        default: 0,
    },
    genre: {
        type: String,
        default: '',
    },
    mood: {
        type: String,
        default: '',
    },
    fileSize: {
        type: Number,
        required: true,
    },
    mimeType: {
        type: String,
        required: true,
    },
    uploadedAt: {
        type: Date,
        default: Date.now,
    },
    usageCount: {
        type: Number,
        default: 0,
    },
    lastUsedAt: {
        type: Date,
        default: null,
    },
});

// Index for faster queries
trackSchema.index({ usageCount: -1, lastUsedAt: -1 });
trackSchema.index({ uploadedAt: -1 });

const Track = mongoose.model('Track', trackSchema);

export default Track;
