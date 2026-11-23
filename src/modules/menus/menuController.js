const { getMenus, getMenuById, createMenu, updateMenu, deleteMenu } = require('./menuService');
const { successResponse } = require('../../utils/response');
const ApiError = require('../../utils/ApiError');

const parsePriceRange = (value, label) => {
    if (value === undefined) {
        return undefined;
    }

    const parsedValue = Number(value);
    if (!Number.isFinite(parsedValue)) {
        throw new ApiError(400, `${label} harus berupa angka yang valid`);
    }

    return parsedValue;
};

const getMenusController = async (req, res, next) => {
    try {
        const { page = 1, limit = 10, search, category, poDate, available, startPriceRange, endPriceRange } = req.query;
        const pageNumber = Math.max(1, Number(page) || 1);
        const limitNumber = Math.max(1, Number(limit) || 10);
        const availableFilter = available === 'true';
        const { menus, totalMenus, source } = await getMenus({ page: pageNumber, limit: limitNumber, search, category, poDate: poDate ? new Date(poDate) : undefined, available: availableFilter, startPriceRange: parsePriceRange(startPriceRange, 'Filter harga minimum'), endPriceRange: parsePriceRange(endPriceRange, 'Filter harga maksimum')});
        const totalPages = Math.ceil(totalMenus / limitNumber);
        return successResponse(res, 200, 'Menu berhasil diambil', { menus, totalMenus, totalPages, source });
    } 
    
    catch (error) {
        next(error);
    }
}

const getMenuByIdController = async (req, res, next) => {
    
    try {
        const { id } = req.params;
        const menu = await getMenuById(id);
        return successResponse(res, 200, 'Menu berhasil diambil', menu);
    } catch (error) {
        next(error);
    }
}

const createMenuController = async (req, res, next) => {

    try {
        const { name, description, price, stock, category, poDate, isAvailable } = req.body;
        const newMenu = await createMenu({ name, description, price, stock, category, poDate, isAvailable });
        return successResponse(res, 201, 'Menu berhasil dibuat', newMenu);

    } catch (error) {
        next(error);
    }
}

const updateMenuController = async (req, res, next) => {
    
    try {
        const { id } = req.params;

        const updatedMenu = await updateMenu(id, req.body);
        return successResponse(res, 200, 'Menu berhasil diperbarui', updatedMenu);
    } catch (error) {
        next(error);
    }
}

const deleteMenuController = async (req, res, next) => {

    try {
        const { id } = req.params;
        const deletedMenu = await deleteMenu(id);
        return successResponse(res, 200, 'Menu berhasil dihapus', deletedMenu);
    } catch (error) {
        next(error);
    }
}

module.exports = {
    getMenusController,
    getMenuByIdController,
    createMenuController,
    updateMenuController,
    deleteMenuController, 
};