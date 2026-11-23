const { z } = require('zod');

const createOrderSchema = z.object({
    notes: z.string().max(255, 'Catatan maksimal berisi 255 karakter').optional(),
    items: z.array(
        z.object({
            menuId: z.string().uuid('Format menuId tidak valid'),
            quantity: z.number().int().positive('Jumlah pesanan minimal 1')
        })
    ).min(1, 'Minimal memesan 1 menu')
});

const updateStatusSchema = z.object({
    status: z.enum(['PREPARING', 'READY', 'COMPLETED'])
});

module.exports = {
    createOrderSchema,
    updateStatusSchema
}