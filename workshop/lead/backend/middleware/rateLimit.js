const Redis = require('ioredis');

// Redis client (optional)
let redisClient = null;
if (process.env.REDIS_URL) {
  redisClient = new Redis(process.env.REDIS_URL);
} else {
  redisClient = new Redis({
    host: 'localhost',
    port: 6379,
    retryStrategy: (times) => {
      if (times > 3) return null; // Fail after 3 retries
      return Math.min(times * 50, 2000);
    }
  });
}

// In-memory fallback if Redis fails
const memoryStore = new Map();

const rateLimit = (windowMs = 15 * 60 * 1000, maxRequests = 100) => {
  return async (req, res, next) => {
    const key = req.ip || 'unknown';
    const now = Date.now();

    try {
      // Try Redis first
      if (redisClient && (await redisClient.ping()).then(p => p === 'PONG')) {
        const count = await redisClient.incr(key);
        if (count === 1) {
          await redisClient.pexpire(key, windowMs);
        }
        if (count > maxRequests) {
          return res.status(429).json({
            success: false,
            message: 'Too many requests, please try again later'
          });
        }
        next();
      } else {
        throw new Error('Redis not available');
      }
    } catch (error) {
      // Fallback to in-memory store
      if (!memoryStore.has(key)) {
        memoryStore.set(key, { count: 0, resetTime: now + windowMs });
      }
      const record = memoryStore.get(key);
      if (now > record.resetTime) {
        record.count = 0;
        record.resetTime = now + windowMs;
      }
      record.count++;
      if (record.count > maxRequests) {
        return res.status(429).json({
          success: false,
          message: 'Too many requests, please try again later'
        });
      }
      next();
    }
  };
};

module.exports = { rateLimit, redisClient };
