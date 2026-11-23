const express = require('express');
const router = express.Router();

const validate = require('../../middlewares/validate');
const { paymentWebhookSchema } = require('./webhookSchema');
const receivePayment = require('./webhookController');

router.post('/', validate(paymentWebhookSchema), receivePayment);

module.exports = router;