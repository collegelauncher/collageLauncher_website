// src/modules/student/payment.service.js
const crypto = require('crypto');

/**
 * Verify Razorpay webhook / checkout signature
 * @param {Object} payload - Raw body object
 * @param {string} signature - X-Razorpay-Signature header
 * @returns {boolean}
 */
function verifyWebhookSignature(payload, signature) {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!secret || !signature) return false;
  const body = typeof payload === 'string' ? payload : (Buffer.isBuffer(payload) ? payload.toString('utf8') : JSON.stringify(payload));
  const expected = crypto
    .createHmac('sha256', secret)
    .update(body)
    .digest('hex');
  const expectedBuf = Buffer.from(expected, 'utf8');
  const actualBuf = Buffer.from(signature, 'utf8');
  return expectedBuf.length === actualBuf.length && crypto.timingSafeEqual(expectedBuf, actualBuf);
}

async function getRazorpayKeys() {
  let keyId = process.env.RAZORPAY_KEY_ID;
  let keySecret = process.env.RAZORPAY_KEY_SECRET;

  try {
    const PaymentGatewaySettings = require('../database/models/PaymentGatewaySettings');
    const dbGateway = await PaymentGatewaySettings.findOne({ key: 'payment-gateway' }).select('+razorpayKeySecret');
    if (dbGateway && dbGateway.isActive && dbGateway.razorpayKeyId && dbGateway.razorpayKeySecret) {
      keyId = dbGateway.razorpayKeyId;
      keySecret = dbGateway.razorpayKeySecret;
    }
  } catch (e) {
    // fallback to process.env
  }
  return { keyId, keySecret };
}

async function getRazorpayInstance() {
  const { keyId, keySecret } = await getRazorpayKeys();
  const Razorpay = require('razorpay');
  return new Razorpay({
    key_id: keyId,
    key_secret: keySecret,
  });
}

/**
 * Verify checkout signature (orderId|paymentId)
 * @param {string} razorpayOrderId
 * @param {string} razorpayPaymentId
 * @param {string} razorpaySignature
 * @returns {Promise<boolean>}
 */
async function verifyPaymentSignature(razorpayOrderId, razorpayPaymentId, razorpaySignature) {
  if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature) return false;
  const { keySecret } = await getRazorpayKeys();
  const secret = keySecret || process.env.RAZORPAY_KEY_SECRET;
  if (!secret) return false;
  const body = razorpayOrderId + '|' + razorpayPaymentId;
  const expected = crypto
    .createHmac('sha256', secret)
    .update(body)
    .digest('hex');
  const expectedBuf = Buffer.from(expected, 'utf8');
  const actualBuf = Buffer.from(razorpaySignature, 'utf8');
  return expectedBuf.length === actualBuf.length && crypto.timingSafeEqual(expectedBuf, actualBuf);
}

/**
 * Create a new Razorpay order
 * @param {number} amountInRupees — amount in rupees (will be converted to paise)
 * @param {string} currency
 * @param {string} receipt
 */
async function createOrder(amountInRupees, currency = 'INR', receipt) {
  const razorpay = await getRazorpayInstance();
  return razorpay.orders.create({
    amount: Number(amountInRupees) * 100,
    currency,
    receipt: receipt || 'rcpt_' + Date.now(),
  });
}

/**
 * Fetch a Razorpay order by id
 * @param {string} orderId
 */
async function fetchOrder(orderId) {
  const razorpay = await getRazorpayInstance();
  return razorpay.orders.fetch(orderId);
}

/**
 * Refund a payment
 * @param {string} paymentId — Razorpay payment id
 * @param {number} amountInRupees — optional partial refund in rupees
 */
async function createRefund(paymentId, amountInRupees) {
  const razorpay = await getRazorpayInstance();
  const opts = { payment_id: paymentId };
  if (amountInRupees !== undefined && amountInRupees !== null) opts.amount = Math.round(Number(amountInRupees) * 100);
  return razorpay.refunds.create(opts);
}

/**
 * Capture a pre-authorized payment (useful for authorization flow)
 * @param {string} paymentId
 * @param {number} amountInRupees
 */
async function capturePayment(paymentId, amountInRupees) {
  const razorpay = await getRazorpayInstance();
  return razorpay.payments.capture(paymentId, Number(amountInRupees) * 100);
}

module.exports = {
  verifyWebhookSignature,
  verifyPaymentSignature,
  createOrder,
  fetchOrder,
  createRefund,
  capturePayment,
  getRazorpayKeys,
};
