const ApiError = require("../../utils/ApiError");
const { successResponse } = require("../../utils/response");
const handlePaymentNotification = require("./webhookService");

const receivePayment = async (req, res, next) => {
    try {
        const incomingSecret = req.headers['x-webhook-secret'];
        if (!incomingSecret || incomingSecret !== process.env.WEBHOOK_SECRET){
            throw new ApiError(401, 'Webhook signature tidak valid');
        }

        const { orderId, paymentRef,  transactionStatus } = req.body;

        const { updatedOrder, alreadyProcessed } = await handlePaymentNotification({ orderId, paymentRef,  transactionStatus });

        return successResponse(res, 200, 
            message = alreadyProcessed 
            ? 'Notifikasi pembayaran sudah diproses sebelumnya'
            : 'Status pembayaran berhasil diperbarui',
            updatedOrder
        )
    } catch (error) {
        next(error);
    }
   
}

module.exports = receivePayment;