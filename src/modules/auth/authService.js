const { hashPassword, comparePassword } = require('../../utils/password');
const { generateToken } = require('../../utils/jwt');
const ApiError = require('../../utils/ApiError')
const prisma = require('../../config/prisma');

const registerService = async (userData) => {
    const isExist = await prisma.user.findUnique({
        where: { email: userData.email }
    });

    if (isExist) {
        throw new ApiError(409, 'Email sudah terpakai');
    }

    const hashedPassword = await hashPassword(userData.password);
    const newUser = await prisma.user.create({
        data:{
            name: userData.name,
            email: userData.email,
            password: hashedPassword,
        }
    })

    return { id: newUser.id, name: newUser.name, email: newUser.email };
}

const loginService = async ({email, password}) => {
    const user = await prisma.user.findUnique({
        where: { email }
    });

    if (!user) {
        throw new ApiError(401, 'Login gagal');
    }

    const isPasswordValid = await comparePassword(password, user.password);
    if (!isPasswordValid) {
        throw new ApiError(401, 'Login gagal');
    }

    const token = generateToken({ id: user.id, email: user.email, role: user.role });

    return {token, user:{id: user.id, name: user.name, email: user.email, role: user.role}};
}

const getUserProfile = async (userId) => {
    const user = await prisma.user.findUnique({
        where: { id: userId },
        select: {
            id: true,
            name: true,
            email: true,
            role: true,
            createdAt: true,
        },
    });

    if (!user) {
        throw new ApiError(404, 'Pengguna tidak ditemukan');
    }

    return user;
};

module.exports = {
    registerService,
    loginService,
    getUserProfile
};