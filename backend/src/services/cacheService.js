import { getRedisClient } from '../config/redis.js';

const CACHE_TTL = 300; // 5 minutes

class CacheService {
    /**
     * Get cached data
     */
    async get(key) {
        try {
            const client = getRedisClient();
            if (!client || !client.isOpen) {
                return null;
            }

            const data = await client.get(key);
            return data ? JSON.parse(data) : null;
        } catch (error) {
            console.error('Cache get error:', error.message);
            return null;
        }
    }

    /**
     * Set cached data with TTL
     */
    async set(key, value, ttl = CACHE_TTL) {
        try {
            const client = getRedisClient();
            if (!client || !client.isOpen) {
                return false;
            }

            await client.setEx(key, ttl, JSON.stringify(value));
            return true;
        } catch (error) {
            console.error('Cache set error:', error.message);
            return false;
        }
    }

    /**
     * Delete cached data by key pattern
     */
    async deletePattern(pattern) {
        try {
            const client = getRedisClient();
            if (!client || !client.isOpen) {
                return false;
            }

            const keys = await client.keys(pattern);
            if (keys.length > 0) {
                await client.del(keys);
            }
            return true;
        } catch (error) {
            console.error('Cache delete error:', error.message);
            return false;
        }
    }

    /**
     * Clear all cache
     */
    async clear() {
        try {
            const client = getRedisClient();
            if (!client || !client.isOpen) {
                return false;
            }

            await client.flushAll();
            return true;
        } catch (error) {
            console.error('Cache clear error:', error.message);
            return false;
        }
    }
}

export default new CacheService();
