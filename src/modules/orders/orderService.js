const prisma = require('../../config/prisma');
const ApiError = require('../../utils/ApiError');
const dateFormatter = require('../../utils/dateFormatter')

const formatOrder = (order) => ({
  ...order,
  orderedAt: dateFormatter(order.createdAt),
});

const createOrder = async (userId, { notes, items }) => {
  const mergedItemsMap = new Map();
  for (const item of items) {
    const currentQty = mergedItemsMap.get(item.menuId) || 0;
    mergedItemsMap.set(item.menuId, currentQty + item.quantity);
  }

  const normalizedItems = Array.from(mergedItemsMap, ([menuId, quantity]) => ({
    menuId,
    quantity,
  }));

  return await prisma.$transaction(async (tx) => {
    let totalPrice = 0;
    const orderItemData = [];

    for (const item of normalizedItems) {
      const menu = await tx.menu.findUnique({
        where: { id: item.menuId },
      });

      if (!menu) {
        throw new ApiError(404, 'Menu tidak ditemukan');
      }

      if (!menu.isAvailable) {
        throw new ApiError(400, `Menu ${menu.name} saat ini tidak tersedia`);
      }

      if (menu.stock < item.quantity) {
        throw new ApiError(
          400,
          `Stok "${menu.name}" tidak mencukupi (tersisa ${menu.stock} porsi)`
        );
      }

      totalPrice += menu.price * item.quantity;
      orderItemData.push({
        menuId: menu.id,
        quantity: item.quantity,
        priceAtPurchase: menu.price,
      });

      const stockUpdate = await tx.menu.updateMany({
        where: {
          id: menu.id,
          stock: { gte: item.quantity },
        },
        data: {
          stock: { decrement: item.quantity },
        },
      });

      if (stockUpdate.count === 0) {
        throw new ApiError(
          400,
          `Stok "${menu.name}" tidak mencukupi karena stok berubah saat pemesanan diproses`
        );
      }
    }

    const newOrder = await tx.order.create({
      data: {
        userId,
        totalPrice,
        notes,
        items: {
          create: orderItemData,
        },
      },
      include: {
        items: {
          include: {
            menu: {
              select: { name: true, category: true },
            },
          },
        },
      },
    });

    return formatOrder(newOrder);
  });
};

const getOrders = async (user) => {
  const where = user.role === 'ADMIN' ? {} : { userId: user.id };
  const orders = await prisma.order.findMany({
    where,
    include: {
      user: { select: { id: true, name: true, email: true } },
      items: {
        include: { menu: { select: { id: true, name: true } } },
      },
    },
    orderBy: { createdAt: 'desc' },
  });
  return orders.map(formatOrder);  
};

const getOrderById = async (orderId, user) => {
  if (!user || !user.id) {
    throw new ApiError(401, 'Autentikasi diperlukan');
  }

  const order = await prisma.order.findUnique({
    where: user.role === 'ADMIN'
      ? { id: orderId }
      : { id: orderId, userId: user.id },
    include: {
      items: {
        include: {
          menu: {
            select: { name: true },
          },
        },
      },
    },
  });

  if (!order) {
    throw new ApiError(404, 'Order tidak ditemukan');
  }

  return formatOrder(order);
};

const updateOrderStatus = async (orderId, status, user) => {
  const order = await getOrderById(orderId, user);
  const allowedTransitions = {
    PENDING: ['PAID'],
    PAID: ['PREPARING'],
    PREPARING: ['READY'],
    READY: ['COMPLETED'],
    COMPLETED: [],
    CANCELLED: [],
  };

  if (!allowedTransitions[order.status].includes(status)) {
    throw new ApiError(
      400,
      `Status pesanan tidak dapat diubah dari ${order.status} ke ${status}`
    );
  }

  const statusUpdate = await prisma.order.updateMany({
    where: { id: orderId, status: order.status },
    data: { status },
  });

  if (statusUpdate.count === 0) {
    throw new ApiError(400, 'Status pesanan telah berubah dan tidak dapat diperbarui');
  }

  const result = await prisma.order.findUnique({ where: { id: orderId } });
  return formatOrder(result);
};

const cancelOrder = async (orderId, user) => {
  const order = await getOrderById(orderId, user);

  if (order.status !== 'PENDING') {
    throw new ApiError(400, 'Hanya pesanan berstatus PENDING yang dapat dibatalkan');
  }

  return await prisma.$transaction(async (tx) => {
    const cancellation = await tx.order.updateMany({
      where: { id: orderId, status: 'PENDING' },
      data: { status: 'CANCELLED' },
    });

    if (cancellation.count === 0) {
      throw new ApiError(400, 'Status pesanan telah berubah dan tidak dapat dibatalkan');
    }

    for (const item of order.items) {
      await tx.menu.update({
        where: { id: item.menuId },
        data: {
          stock: { increment: item.quantity },
        },
      });
    }

    const cancelled = await tx.order.findUnique({ where: { id: orderId } });
    return formatOrder(cancelled);
  });
};

module.exports = {
  createOrder,
  getOrders,
  getOrderById,
  updateOrderStatus,
  cancelOrder,
};