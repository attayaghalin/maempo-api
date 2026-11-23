const express = require('express');
const router = express.Router();

const { getMenusController, getMenuByIdController, createMenuController, updateMenuController, deleteMenuController } = require('./menuController');
const { createMenuSchema, updateMenuSchema } = require('./menuSchema');
const validate = require('../../middlewares/validate');
const { authMiddleware, adminMiddleware } = require('../../middlewares/authMiddleware');
const { validateUUID } = require('../../middlewares/validateParams');

router.get('/', getMenusController);
router.get('/:id', validateUUID, getMenuByIdController);
router.post('/', authMiddleware, adminMiddleware, validate(createMenuSchema), createMenuController);
router.patch('/:id', authMiddleware, adminMiddleware, validateUUID, validate(updateMenuSchema), updateMenuController);
router.delete('/:id', authMiddleware, adminMiddleware, validateUUID, deleteMenuController);

module.exports = router;

