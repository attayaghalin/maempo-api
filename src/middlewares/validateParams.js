const { z } = require('zod');

const uuidSchema = z.string().uuid('Format ID tidak valid');

const validateUUID = (req, res, next) => {
    const result = uuidSchema.safeParse(req.params.id);
    if (!result.success) {
        return res.status(400).json({
            success: false,
            message: 'Format ID tidak valid',
        });
    }
    next();
};

module.exports = { validateUUID };