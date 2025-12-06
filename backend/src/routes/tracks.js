import express from 'express';
import { parseFile } from 'music-metadata';
import path from 'path';
import fs from 'fs';
import Track from '../models/Track.js';
import upload from '../middleware/upload.js';

const router = express.Router();

/**
 * POST /api/tracks/upload
 * Upload a music file
 */
router.post('/upload', upload.single('file'), async (req, res, next) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                error: 'No file uploaded',
            });
        }

        // Extract metadata using music-metadata
        let metadata = {};
        try {
            metadata = await parseFile(req.file.path);
        } catch (error) {
            console.warn('Could not extract metadata:', error.message);
        }

        // Create track document
        const track = new Track({
            filename: req.file.originalname,
            storedFilename: req.file.filename,
            filepath: req.file.path,
            title: metadata.common?.title || req.file.originalname.replace(/\.[^/.]+$/, ''),
            artist: metadata.common?.artist || '',
            duration: metadata.format?.duration || 0,
            genre: metadata.common?.genre?.[0] || '',
            fileSize: req.file.size,
            mimeType: req.file.mimetype,
        });

        await track.save();

        res.status(201).json({
            success: true,
            message: 'Track uploaded successfully',
            track,
        });
    } catch (error) {
        next(error);
    }
});

/**
 * GET /api/tracks
 * List all tracks
 */
router.get('/', async (req, res, next) => {
    try {
        const { sort = 'uploadedAt', order = 'desc' } = req.query;

        const sortOrder = order === 'asc' ? 1 : -1;
        const tracks = await Track.find().sort({ [sort]: sortOrder });

        res.json({
            success: true,
            count: tracks.length,
            tracks,
        });
    } catch (error) {
        next(error);
    }
});

/**
 * GET /api/tracks/:id
 * Get single track details
 */
router.get('/:id', async (req, res, next) => {
    try {
        const track = await Track.findById(req.params.id);

        if (!track) {
            return res.status(404).json({
                success: false,
                error: 'Track not found',
            });
        }

        res.json({
            success: true,
            track,
        });
    } catch (error) {
        next(error);
    }
});

/**
 * GET /api/tracks/:id/stream
 * Stream audio file
 */
router.get('/:id/stream', async (req, res, next) => {
    try {
        const track = await Track.findById(req.params.id);

        if (!track) {
            return res.status(404).json({
                success: false,
                error: 'Track not found',
            });
        }

        const filePath = track.filepath;

        // Check if file exists
        if (!fs.existsSync(filePath)) {
            return res.status(404).json({
                success: false,
                error: 'Audio file not found',
            });
        }

        const stat = fs.statSync(filePath);
        const fileSize = stat.size;
        const range = req.headers.range;

        if (range) {
            // Handle range requests for seeking
            const parts = range.replace(/bytes=/, '').split('-');
            const start = parseInt(parts[0], 10);
            const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;
            const chunksize = end - start + 1;

            const file = fs.createReadStream(filePath, { start, end });
            const head = {
                'Content-Range': `bytes ${start}-${end}/${fileSize}`,
                'Accept-Ranges': 'bytes',
                'Content-Length': chunksize,
                'Content-Type': track.mimeType,
            };

            res.writeHead(206, head);
            file.pipe(res);
        } else {
            // Stream entire file
            const head = {
                'Content-Length': fileSize,
                'Content-Type': track.mimeType,
            };

            res.writeHead(200, head);
            fs.createReadStream(filePath).pipe(res);
        }
    } catch (error) {
        next(error);
    }
});

/**
 * DELETE /api/tracks/:id
 * Delete a track
 */
router.delete('/:id', async (req, res, next) => {
    try {
        const track = await Track.findById(req.params.id);

        if (!track) {
            return res.status(404).json({
                success: false,
                error: 'Track not found',
            });
        }

        // Delete file from filesystem
        if (fs.existsSync(track.filepath)) {
            fs.unlinkSync(track.filepath);
        }

        // Delete from database
        await Track.findByIdAndDelete(req.params.id);

        res.json({
            success: true,
            message: 'Track deleted successfully',
        });
    } catch (error) {
        next(error);
    }
});

export default router;
