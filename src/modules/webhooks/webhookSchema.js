const { z } = require('zod');

const paymentWebhookSchema = z.object({
    orderId: z.string().uuid('Format orderId tidak valid'),
    paymentRef: z.string().min(5, 'Kode referensi pembayaran wajib diisi'),
    transactionStatus: z.enum(['SUCCESS', 'EXPIRED', 'FAILED']),
});

module.exports = { paymentWebhookSchema };
