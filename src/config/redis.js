const Redis = require('ioredis');

const redis = new Redis(process.env.REDIS_URL, {
  maxRetriesPerRequest: 2,
  retryStrategy(times) {
    if (times > 3) return null; 
    return Math.min(times * 200, 1000);
  },
});

redis.on('connect', () => {
  console.log('Terhubung ke Redis');
});

redis.on('error', (err) => {
  console.error('Koneksi Redis bermasalah (fallback ke database):', err.message);
});

module.exports = redis;