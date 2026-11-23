const express = require('express');
const router = express.Router();

const { registerController, loginController, getProfileController } = require('./authController');
const { registerSchema, loginSchema } = require('./authSchema');
const validate = require('../../middlewares/validate');
const { authMiddleware } = require('../../middlewares/authMiddleware');
const { authLimiter } = require('../../middlewares/rateLimiterMiddleware');

router.post('/register', validate(registerSchema), registerController);
router.post('/login', authLimiter, validate(loginSchema), loginController);
router.get('/me', authMiddleware, getProfileController);

module.exports = router;