const express = require('express');
const helmet = require('helmet');
const cors = require('cors');

const authRoutes = require('./modules/auth/authRoutes');
const menuRoutes = require('./modules/menus/menuRoutes');
const orderRoutes = require('./modules/orders/orderRoutes');
const webhookRoutes = require('./modules/webhooks/webhookRoutes');
const ApiError = require('./utils/ApiError');
const errorMiddleware = require('./middlewares/errorMiddleware');

const app = express();
app.set('trust proxy', 1);

app.use(helmet());
app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'MaemPO API berjalan dengan normal',
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/menus', menuRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/payment', webhookRoutes)
app.use((req, res, next) => {
    next(new ApiError(404, `Endpoint ${req.originalUrl} tidak ditemukan`));
})

app.use(errorMiddleware);

module.exports = app;