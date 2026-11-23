const { errorResponse } = require('../utils/response');

const errorMiddleware = (err, req, res, next) => {
    if (!err.isOperational) {
        console.error('[UNHANDLED ERROR]', err);
    }
    let statusCode = err.statusCode || 500;
    let message = err.message || 'Terjadi kesalahan pada server';

    if(err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
        statusCode = 401;
        message = 'Token tidak valid atau sudah kadaluarsa';
    }

    if (err.code === 'P2002') {
        statusCode = 409;
        message = 'Data sudah terdaftar';
    } 

    if (err.code === 'P2023') {
        statusCode = 400;
        message = 'Format ID tidak valid';
    }

  if (err.code === 'P2025') {
        statusCode = 404;
        message = 'Data tidak ditemukan';
    }

    const responseMessage = (statusCode === 500 && process.env.NODE_ENV === 'production')
        ? 'Terjadi kesalahan pada server'
        : message;

    return errorResponse(res, statusCode, responseMessage);
}
module.exports = errorMiddleware;