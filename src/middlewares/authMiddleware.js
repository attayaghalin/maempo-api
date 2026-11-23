const ApiError = require('../utils/ApiError');
const { verifyToken } = require('../utils/jwt');

const authMiddleware = (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            throw new ApiError(401, 'Token autentikasi tidak ditemukan');
        }

        const token = authHeader.split(' ')[1];

        const decoded = verifyToken(token);
        req.user = decoded;
        next();

    } catch (error) {
        next(error);
    }
}

const adminMiddleware = (req, res, next) => {
    if (!req.user || req.user.role !== 'ADMIN') {
        return next(new ApiError(403, 'Akses ditolak: Anda tidak memiliki izin untuk aksi ini'));
    }
    next();
};

module.exports = {
    authMiddleware,
    adminMiddleware
};