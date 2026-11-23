const { createOrder, getOrders, getOrderById, updateOrderStatus, cancelOrder } = require('./orderService');
const { successResponse } = require('../../utils/response');

const createOrderController = async (req, res, next) => {
    try {
        const userId = req.user.id;

        const { notes, items } = req.body;

        const newOrder = await createOrder(userId, { notes, items });
        return successResponse(res, 201, 'Order berhasil dibuat', newOrder);

    } catch (error) {
        next(error);
    }
}

const getOrdersController = async (req, res, next) => {
    try {
        const user = req.user;

        const orders = await getOrders(user);
        return successResponse(res, 200, 'Order berhasil diambil', orders);
    } 
    
    catch (error) {
        next(error);
    }
}

const getOrderByIdController = async (req, res, next) => {
    
    try {
        const { id } = req.params;
        const order = await getOrderById(id, req.user);
        return successResponse(res, 200, 'Order berhasil diambil', order);
    } catch (error) {
        next(error);
    }
}

const updateOrderStatusController = async (req, res, next) => {
    
    try {
        const { id } = req.params;
        const { status } = req.body;

        const updatedOrderStatus = await updateOrderStatus(id, status, req.user);
        return successResponse(res, 200, 'Order status berhasil diperbarui', updatedOrderStatus);
    } catch (error) {
        next(error);
    }
}

const cancelOrderController = async (req, res, next) => {
    try {
        const { id } = req.params;
        const cancelledOrder = await cancelOrder(id, req.user);
        return successResponse(res, 200, 'Order berhasil dibatalkan', cancelledOrder);
    } catch (error) {
        next(error);
    }
}

module.exports = {
    createOrderController,
    getOrdersController,
    getOrderByIdController,
    updateOrderStatusController,
    cancelOrderController 
};