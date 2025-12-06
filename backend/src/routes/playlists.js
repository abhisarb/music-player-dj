import express from 'express';
import Playlist from '../models/Playlist.js';
import Track from '../models/Track.js';
import playlistGenerator from '../services/playlistGenerator.js';
import cacheService from '../services/cacheService.js';

const router = express.Router();

/**
 * POST /api/playlists/generate
 * Generate a mood-based playlist using AI
 */
router.post('/generate', async (req, res, next) => {
    try {
        const { moodPrompt } = req.body;

        if (!moodPrompt || moodPrompt.trim() === '') {
            return res.status(400).json({
                success: false,
                error: 'Mood prompt is required',
            });
        }

        // Get all available tracks
        const availableTracks = await Track.find();

        if (availableTracks.length === 0) {
            return res.status(400).json({
                success: false,
                error: 'No tracks available. Please upload some music first.',
            });
        }

        // Generate playlist using AI
        const { success, playlist, llmResponse } = await playlistGenerator.generatePlaylist(
            moodPrompt,
            availableTracks
        );

        if (!success) {
            return res.status(500).json({
                success: false,
                error: 'Failed to generate playlist',
            });
        }

        // Update usage count for selected tracks
        const trackIds = playlist.tracks.map((t) => t.trackId);
        await Track.updateMany(
            { _id: { $in: trackIds } },
            {
                $inc: { usageCount: 1 },
                $set: { lastUsedAt: new Date() },
            }
        );

        // Calculate total duration
        const selectedTracks = await Track.find({ _id: { $in: trackIds } });
        const totalDuration = selectedTracks.reduce((sum, track) => sum + track.duration, 0);

        // Save playlist to database
        const newPlaylist = new Playlist({
            moodPrompt,
            tracks: playlist.tracks,
            metadata: {
                totalDuration,
                trackCount: playlist.tracks.length,
                llmModel: 'gemini-1.5-flash',
                llmResponse,
            },
        });

        await newPlaylist.save();

        // Populate track details
        await newPlaylist.populate('tracks.trackId');

        // Invalidate top tracks cache
        await cacheService.deletePattern('top-tracks:*');

        res.status(201).json({
            success: true,
            message: 'Playlist generated successfully',
            playlist: newPlaylist,
            explanation: playlist.explanation,
        });
    } catch (error) {
        next(error);
    }
});

/**
 * GET /api/playlists
 * List all playlists
 */
router.get('/', async (req, res, next) => {
    try {
        const playlists = await Playlist.find()
            .sort({ generatedAt: -1 })
            .populate('tracks.trackId');

        res.json({
            success: true,
            count: playlists.length,
            playlists,
        });
    } catch (error) {
        next(error);
    }
});

/**
 * GET /api/playlists/:id
 * Get single playlist with full track details
 */
router.get('/:id', async (req, res, next) => {
    try {
        const playlist = await Playlist.findById(req.params.id).populate('tracks.trackId');

        if (!playlist) {
            return res.status(404).json({
                success: false,
                error: 'Playlist not found',
            });
        }

        res.json({
            success: true,
            playlist,
        });
    } catch (error) {
        next(error);
    }
});

/**
 * DELETE /api/playlists/:id
 * Delete a playlist
 */
router.delete('/:id', async (req, res, next) => {
    try {
        const playlist = await Playlist.findById(req.params.id);

        if (!playlist) {
            return res.status(404).json({
                success: false,
                error: 'Playlist not found',
            });
        }

        await Playlist.findByIdAndDelete(req.params.id);

        res.json({
            success: true,
            message: 'Playlist deleted successfully',
        });
    } catch (error) {
        next(error);
    }
});

export default router;
