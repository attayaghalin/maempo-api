const rateLimit = require('express-rate-limit');
const ApiError = require('../utils/ApiError');

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: new ApiError(429,'Terlalu banyak percobaan login. Silakan coba lagi setelah 15 menit.'),
});

const orderLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: new ApiError(429, 'Terlalu banyak permintaan pesanan. Tunggu 1 menit sebelum memesan kembali.'),
});

module.exports = {
    authLimiter,
    orderLimiter
}