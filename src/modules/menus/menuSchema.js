const { z } = require('zod');

const createMenuSchema = z.object({
    name: z.string().min(3, 'Nama menu minimal 3 karakter').max(100, 'Nama menu maksimal 100 karakter'),
    description: z.string().optional(),
    price: z.number().int().positive('Harga harus lebih dari 0'),
    stock: z.number().int().min(0, 'Stok tidak boleh negatif'),
    category: z.string().min(2, 'Kategori wajib diisi'),
    poDate: z.coerce.date({ invalid_type_error: 'Format tanggal PO tidak valid' }),
    isAvailable: z.boolean().optional()
})

const updateMenuSchema = createMenuSchema.partial();

module.exports = {
    createMenuSchema,
    updateMenuSchema
};