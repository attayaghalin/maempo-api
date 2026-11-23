const prisma = require("../../config/prisma");
const ApiError = require("../../utils/ApiError");

const findOrderWithItems = (client, orderId) => client.order.findUnique({
    where: { id: orderId },
    include: { items: true },
});

const handlePaymentNotification = async ({ orderId, paymentRef, transactionStatus }) => {
    const order = await findOrderWithItems(prisma, orderId);

    if (!order) {
        throw new ApiError(404, 'Pesanan tidak ditemukan');
    }

    if (order.status === 'PAID') {
        return { updatedOrder: order, alreadyProcessed: true };
    }

    if (order.status === 'CANCELLED' &&
        transactionStatus !== 'SUCCESS' &&
        order.paymentRef === paymentRef) {
        return { updatedOrder: order, alreadyProcessed: true };
    }

    if (order.status !== 'PENDING') {
        throw new ApiError(400, `Pesanan berstatus ${order.status} tidak dapat diproses pembayarannya`);
    }

    if (transactionStatus === 'SUCCESS') {
        const paymentUpdate = await prisma.order.updateMany({
            where: { id: orderId, status: 'PENDING' },
            data: {
                status: 'PAID',
                paymentRef
            },
        });

        const updatedOrder = await findOrderWithItems(prisma, orderId);
        if (!updatedOrder) {
            throw new ApiError(404, 'Pesanan tidak ditemukan');
        }

        if (paymentUpdate.count === 0 && updatedOrder.status !== 'PAID') {
            throw new ApiError(400, `Pesanan berstatus ${updatedOrder.status} tidak dapat diproses pembayarannya`);
        }

        return { updatedOrder, alreadyProcessed: paymentUpdate.count === 0 };
    }
    
    return await prisma.$transaction(async (tx) => {
        const cancellation = await tx.order.updateMany({
            where: { id: orderId, status: 'PENDING' },
            data: { status: 'CANCELLED', paymentRef },
        });

        if (cancellation.count === 0) {
            const updatedOrder = await findOrderWithItems(tx, orderId);
            if (!updatedOrder) {
                throw new ApiError(404, 'Pesanan tidak ditemukan');
            }

            if (updatedOrder.status === 'PAID' ||
                (updatedOrder.status === 'CANCELLED' && updatedOrder.paymentRef === paymentRef)) {
                return { updatedOrder, alreadyProcessed: true };
            }

            throw new ApiError(
                400,
                `Pesanan berstatus ${updatedOrder.status} tidak dapat diproses pembayarannya`
            );
        }

        for (const item of order.items) {
            await tx.menu.update({
                where: { id: item.menuId },
                data: { stock: { increment: item.quantity } } 
            });
        }

        const updatedOrder = await findOrderWithItems(tx, orderId);
        return { updatedOrder, alreadyProcessed: false };
    });
}

module.exports = handlePaymentNotification;
