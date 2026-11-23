const express = require('express');
const router = express.Router();

const { createOrderController, getOrdersController, getOrderByIdController, updateOrderStatusController, cancelOrderController } = require('./orderController');
const { createOrderSchema, updateStatusSchema } = require('./orderSchema');
const validate = require('../../middlewares/validate');
const { authMiddleware, adminMiddleware } = require('../../middlewares/authMiddleware');
const { orderLimiter } = require('../../middlewares/rateLimiterMiddleware');
const { validateUUID } = require('../../middlewares/validateParams');

router.post('/', authMiddleware, orderLimiter, validate(createOrderSchema), createOrderController);
router.get('/', authMiddleware, getOrdersController);
router.get('/:id', authMiddleware, validateUUID, getOrderByIdController);
router.patch('/:id/status', authMiddleware, adminMiddleware, validateUUID, validate(updateStatusSchema), updateOrderStatusController);
router.patch('/:id/cancel', authMiddleware, validateUUID, cancelOrderController);

module.exports = router;