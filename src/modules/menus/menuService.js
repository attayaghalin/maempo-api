const prisma = require('../../config/prisma');
const redis = require('../../config/redis');
const ApiError = require('../../utils/ApiError');

const MENU_CACHE_TTL = 300;

const invalidateMenuCache = async () => {
    try {
        let cursor = '0';
        do {
            const [nextCursor, keys] = await redis.scan(cursor, 'MATCH', 'menus:*', 'COUNT', 100);
            if (keys.length > 0) {
                await redis.del(...keys);
            }
            cursor = nextCursor;
        } while (cursor !== '0');
    } catch (err) {
        console.error('Gagal menghapus cache menu: ', err.message);
    }
    
}

const getMenus = async ({ page, limit, search, category, poDate, available, startPriceRange, endPriceRange }) => {
    const cacheKey = `menus:p=${page}:l=${limit}:s=${(search || '').toLowerCase()}:c=${(category || '').toLowerCase()}:d=${poDate || ''}:a=${available || ''}:sp=${startPriceRange || ''}:ep=${endPriceRange || ''}`;

    try {
        const cachedData = await redis.get(cacheKey);
        if (cachedData) {
            return {
                ...JSON.parse(cachedData),
                source: 'cache'
            }
        }
    } catch (err) {
        console.error('Gagal membaca redis: ', err.message);
    }

    const skip = (page - 1) * limit;
    const where = {};

    if (search) {
        where.OR = [
                {name: { contains: search, mode: 'insensitive' }},
                {description: { contains: search, mode: 'insensitive' }}
            ]
        }

    if (available) {
        where.isAvailable = true;
    }

    if (category) {
        where.category = { equals: category, mode: 'insensitive' };
    }

    if (poDate) {
        const startOfDay = new Date(poDate);
        startOfDay.setUTCHours(0, 0, 0, 0);
        const endOfDay = new Date(poDate);
        endOfDay.setUTCHours(23, 59, 59, 999);

        where.poDate = { gte: startOfDay, lte: endOfDay };
    }

    if (startPriceRange && endPriceRange) {
        where.price = { gte: startPriceRange, lte: endPriceRange };
    } else if (startPriceRange) {
        where.price = { gte: startPriceRange };
    } else if (endPriceRange) {
        where.price = { lte: endPriceRange };
    }

    const menus = await prisma.menu.findMany({
        where: where,
        skip: skip,
        take: limit,
        orderBy: { createdAt: 'desc' }
    })

    const totalMenus = await prisma.menu.count({ where: where });

    const result = {
        menus,
        totalMenus
    };

    try {
        await redis.set(cacheKey, JSON.stringify(result), 'EX', MENU_CACHE_TTL);
    } catch (err) {
        console.error('Gagal menulis redis :', err.message);
    }

    return { ...result, source: 'database' };
};

const getMenuById = async (id) => {
    const menu = await prisma.menu.findUnique({
        where: { id: id }
    });

    if (!menu) {
        throw new ApiError(404, 'Menu tidak ditemukan');
    }

    return menu;
}

const createMenu = async (data) => {
    const createdMenu = await prisma.menu.create({ data });
    await invalidateMenuCache();
    return createdMenu;
};

const updateMenu = async (id, data) => {
  await getMenuById(id);

  const updatedMenu = await prisma.menu.update({
    where: { id },
    data,
  });
  await invalidateMenuCache();
  return updatedMenu;
};

const deleteMenu = async (id) => {
  await getMenuById(id);

  const deletedMenu = await prisma.menu.delete({ where: { id } });
  await invalidateMenuCache();
  return deletedMenu;
};

module.exports = {
    getMenus,
    getMenuById,
    createMenu,
    updateMenu,
    deleteMenu
};