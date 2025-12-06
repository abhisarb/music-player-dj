import { getGeminiModel } from '../config/gemini.js';

class PlaylistGenerator {
    /**
     * Generate playlist using Gemini AI
     */
    async generatePlaylist(moodPrompt, availableTracks) {
        const model = getGeminiModel();

        // Fallback to random selection if Gemini not available
        if (!model) {
            console.log('⚠️  Using fallback playlist generation (random selection)');
            return this.fallbackGeneration(availableTracks);
        }

        try {
            // Prepare track data for LLM
            const trackData = availableTracks.map((track) => ({
                id: track._id.toString(),
                title: track.title || track.filename,
                artist: track.artist || 'Unknown',
                genre: track.genre || 'Unknown',
                mood: track.mood || '',
                duration: track.duration,
            }));

            // Create prompt
            const prompt = this.createPrompt(moodPrompt, trackData);

            // Call Gemini API
            const result = await model.generateContent(prompt);
            const response = await result.response;
            const text = response.text();

            // Parse response
            const playlist = this.parseResponse(text);

            return {
                success: true,
                playlist,
                llmResponse: text,
            };
        } catch (error) {
            console.error('Gemini API error:', error.message);
            console.log('⚠️  Falling back to random selection');
            return this.fallbackGeneration(availableTracks);
        }
    }

    /**
     * Create prompt for Gemini
     */
    createPrompt(moodPrompt, tracks) {
        return `You are a professional DJ with expertise in creating mood-based playlists.

Task: Create a playlist for the mood: "${moodPrompt}"

Available tracks:
${JSON.stringify(tracks, null, 2)}

Instructions:
1. Select 3-6 tracks that best match the mood "${moodPrompt}"
2. Order them to create a cohesive listening experience
3. Assign a weight (0.0 to 1.0) indicating how well each track matches the mood
4. Provide a brief reason for each selection

Return ONLY valid JSON in this exact format (no markdown, no code blocks):
{
  "tracks": [
    {
      "trackId": "track_id_here",
      "order": 1,
      "weight": 0.95,
      "reason": "Brief explanation"
    }
  ],
  "explanation": "Overall playlist curation explanation"
}`;
    }

    /**
     * Parse Gemini response
     */
    parseResponse(text) {
        try {
            // Remove markdown code blocks if present
            let cleanText = text.trim();
            cleanText = cleanText.replace(/```json\n?/g, '');
            cleanText = cleanText.replace(/```\n?/g, '');
            cleanText = cleanText.trim();

            const parsed = JSON.parse(cleanText);

            // Validate structure
            if (!parsed.tracks || !Array.isArray(parsed.tracks)) {
                throw new Error('Invalid response structure');
            }

            return parsed;
        } catch (error) {
            console.error('Failed to parse LLM response:', error.message);
            throw error;
        }
    }

    /**
     * Fallback generation (random selection)
     */
    fallbackGeneration(availableTracks) {
        const count = Math.min(5, availableTracks.length);
        const shuffled = [...availableTracks].sort(() => Math.random() - 0.5);
        const selected = shuffled.slice(0, count);

        const playlist = {
            tracks: selected.map((track, index) => ({
                trackId: track._id.toString(),
                order: index + 1,
                weight: 0.5,
                reason: 'Random selection (LLM unavailable)',
            })),
            explanation: 'Playlist generated using random selection as LLM is unavailable.',
        };

        return {
            success: true,
            playlist,
            llmResponse: 'Fallback generation used',
        };
    }
}

export default new PlaylistGenerator();
