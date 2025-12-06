import mongoose from 'mongoose';

const playlistSchema = new mongoose.Schema({
    moodPrompt: {
        type: String,
        required: true,
    },
    tracks: [
        {
            trackId: {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'Track',
                required: true,
            },
            order: {
                type: Number,
                required: true,
            },
            weight: {
                type: Number,
                default: 1.0,
            },
            reason: {
                type: String,
                default: '',
            },
        },
    ],
    generatedAt: {
        type: Date,
        default: Date.now,
    },
    metadata: {
        totalDuration: {
            type: Number,
            default: 0,
        },
        trackCount: {
            type: Number,
            default: 0,
        },
        llmModel: {
            type: String,
            default: 'gemini-1.5-flash',
        },
        llmResponse: {
            type: String,
            default: '',
        },
    },
});

// Index for faster queries
playlistSchema.index({ generatedAt: -1 });
playlistSchema.index({ moodPrompt: 1 });

const Playlist = mongoose.model('Playlist', playlistSchema);

export default Playlist;
