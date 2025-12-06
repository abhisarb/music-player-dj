import { createClient } from 'redis';

let redisClient = null;

const connectRedis = async () => {
    try {
        redisClient = createClient({
            socket: {
                host: process.env.REDIS_HOST || 'localhost',
                port: process.env.REDIS_PORT || 6379,
                reconnectStrategy: false,
            },
        });

        redisClient.on('error', (err) => {
            console.error('❌ Redis Client Error:', err);
        });

        redisClient.on('connect', () => {
            console.log('✅ Redis Connected');
        });

        await redisClient.connect();
    } catch (error) {
        console.error('❌ Redis Connection Error:', error.message);
        console.log('⚠️  Continuing without Redis cache...');
    }
};

const getRedisClient = () => redisClient;

export { connectRedis, getRedisClient };
