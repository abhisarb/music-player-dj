import express from 'express';
import Track from '../models/Track.js';
import cacheService from '../services/cacheService.js';

const router = express.Router();

/**
 * GET /api/stats/top-tracks
 * Get most used tracks with caching
 */
router.get('/top-tracks', async (req, res, next) => {
    try {
        const limit = parseInt(req.query.limit) || 10;
        const cacheKey = `top-tracks:${limit}`;

        // Try to get from cache
        const cachedData = await cacheService.get(cacheKey);
        if (cachedData) {
            console.log('✅ Cache HIT for top tracks');
            return res.json({
                success: true,
                cached: true,
                count: cachedData.length,
                tracks: cachedData,
            });
        }

        console.log('❌ Cache MISS for top tracks - querying database');

        // Query database with aggregation
        const topTracks = await Track.aggregate([
            // Only include tracks that have been used
            { $match: { usageCount: { $gt: 0 } } },
            // Sort by usage count and last used date
            { $sort: { usageCount: -1, lastUsedAt: -1 } },
            // Limit results
            { $limit: limit },
            // Project only needed fields
            {
                $project: {
                    _id: 1,
                    filename: 1,
                    title: 1,
                    artist: 1,
                    genre: 1,
                    duration: 1,
                    usageCount: 1,
                    lastUsedAt: 1,
                },
            },
        ]);

        // Store in cache
        await cacheService.set(cacheKey, topTracks);

        res.json({
            success: true,
            cached: false,
            count: topTracks.length,
            tracks: topTracks,
        });
    } catch (error) {
        next(error);
    }
});

/**
 * GET /api/stats/overview
 * Get general statistics
 */
router.get('/overview', async (req, res, next) => {
    try {
        const totalTracks = await Track.countDocuments();
        const totalPlaylists = await (await import('../models/Playlist.js')).default.countDocuments();

        const mostUsedTrack = await Track.findOne()
            .sort({ usageCount: -1 })
            .select('title artist usageCount');

        const recentlyAdded = await Track.find()
            .sort({ uploadedAt: -1 })
            .limit(5)
            .select('title artist uploadedAt');

        res.json({
            success: true,
            stats: {
                totalTracks,
                totalPlaylists,
                mostUsedTrack,
                recentlyAdded,
            },
        });
    } catch (error) {
        next(error);
    }
});

/**
 * POST /api/stats/clear-cache
 * Clear all cache (for testing/debugging)
 */
router.post('/clear-cache', async (req, res, next) => {
    try {
        await cacheService.clear();

        res.json({
            success: true,
            message: 'Cache cleared successfully',
        });
    } catch (error) {
        next(error);
    }
});

export default router;
