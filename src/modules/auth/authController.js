const { registerService, loginService, getUserProfile } = require('./authService');
const { successResponse } = require('../../utils/response');

const registerController = async (req, res, next) => {
    try {
        const { name, email, password } = req.body;

        const newUser = await registerService({ name, email, password });
        return successResponse(res, 201, 'Registrasi berhasil', newUser)
    } catch (error) {
        next(error);
    }
}

const loginController = async (req, res, next) => {
    
    try {
        const { email, password } = req.body;

        const { token, user } = await loginService({ email, password });
        return successResponse(res, 200, 'Login berhasil', { token, user });

    } catch (error) {
        next(error);
    }
}

const getProfileController = async (req, res, next) => {
    try {
        const userId = req.user.id;

        const user = await getUserProfile(userId);
        return successResponse(res, 200, 'Profil pengguna berhasil diambil', user)
    } catch (error) {
        next(error);
    }
}

module.exports = {
    registerController,
    loginController,
    getProfileController
};