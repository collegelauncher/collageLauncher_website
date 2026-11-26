const crypto = require('crypto');
const Payment = require('../../database/models/Payment');
const Transaction = require('../../database/models/Transaction');
const Application = require('../../database/models/Application');
const ApplicationDraft = require('../../database/models/ApplicationDraft');
const User = require('../../database/models/User');
const emailService = require('../../shared-services/email.service');
const logger = require('../../config/logger');
const financeService = require('../../modules/finance/finance.service');

/**
 * Handle incoming Razorpay Webhook events
 */
const handleWebhook = async (req, res) => {
  try {
    const signature = req.headers['x-razorpay-signature'];
    const secret = process.env.RAZORPAY_WEBHOOK_SECRET;

    if (!signature) {
      logger.warn('[Webhook] Missing x-razorpay-signature header');
      return res.status(400).json({ success: false, message: 'Missing Razorpay signature' });
    }

    if (!secret || secret === 'your_webhook_secret') {
      logger.error('[Webhook] RAZORPAY_WEBHOOK_SECRET is not configured or is placeholder in .env!');
      return res.status(500).json({ success: false, message: 'Webhook secret not configured on server' });
    }

    // Verify signature using timing-safe comparison on raw request body
    const expectedSignature = crypto
      .createHmac('sha256', secret)
      .update(req.body.toString())
      .digest('hex');

    const expectedBuf = Buffer.from(expectedSignature, 'utf8');
    const actualBuf = Buffer.from(signature, 'utf8');

    if (expectedBuf.length !== actualBuf.length || !crypto.timingSafeEqual(expectedBuf, actualBuf)) {
      logger.error('[Webhook] Invalid signature match');
      return res.status(400).json({ success: false, message: 'Invalid signature' });
    }

    const payload = JSON.parse(req.body.toString());
    const event = payload.event;
    
    logger.info(`[Webhook] Razorpay event received: ${event}`);

    if (event === 'payment.captured' || event === 'payment.failed') {
      const paymentEntity = payload.payload.payment.entity;
      const orderId = paymentEntity.order_id;
      const paymentId = paymentEntity.id;
      const amount = paymentEntity.amount / 100; // Razorpay sends amount in paise
      
      const newStatus = event === 'payment.captured' ? 'success' : 'failed';

      // Find the Payment record associated with this Razorpay order ID
      const payment = await Payment.findOne({ razorpayOrderId: orderId });
      if (!payment) {
        logger.warn(`[Webhook] Payment record not found for Razorpay order ID: ${orderId}`);
        return res.status(200).json({ success: true, message: 'Payment record not found, ignored.' });
      }

      // Assert amount and currency match expected payment in integer paise
      const expectedPaise = Math.round(payment.amount * 100);
      const receivedPaise = Math.round(paymentEntity.amount);
      const expectedCurrency = (payment.currency || 'INR').toUpperCase();
      const receivedCurrency = (paymentEntity.currency || 'INR').toUpperCase();

      if (newStatus === 'success' && (expectedPaise !== receivedPaise || expectedCurrency !== receivedCurrency)) {
        logger.error('[Webhook] Amount or currency mismatch for order: ' + orderId + '. Expected: ' + expectedPaise + ' paise ' + expectedCurrency + ', Received: ' + receivedPaise + ' paise ' + receivedCurrency);
        payment.metadata = {
          ...(payment.metadata || {}),
          needsReview: true,
          reviewReason: 'amount/currency mismatch',
          webhookAmount: paymentEntity.amount,
          webhookCurrency: paymentEntity.currency
        };
        payment.markModified('metadata');
        await payment.save();
        return res.status(200).json({ success: true, message: 'Amount or currency mismatch recorded for review' });
      }

      // Check if status is already updated to avoid double processing
      if (payment.status === newStatus) {
        logger.info(`[Webhook] Payment ${orderId} already processed with status: ${newStatus}`);
        return res.status(200).json({ success: true, message: 'Payment already processed' });
      }

      // Update the Payment record
      payment.status = newStatus;
      payment.razorpayPaymentId = paymentId;
      payment.paymentId = paymentId;
      await payment.save();

      logger.info(`[Webhook] Payment record updated: ${payment._id} to ${newStatus}`);

      // Create transaction record if payment succeeded
      if (newStatus === 'success') {
        try {
          await Transaction.create({
            userId:         payment.userId,
            type:           'credit',
            amount:         payment.amount,
            source:         'payment',
            referenceId:    payment._id,
            referenceModel: 'Payment',
            description:    `Application fee payment captured. Order: ${orderId}`,
            status:         'success'
          });
          logger.info(`[Webhook] Transaction record created for payment: ${payment._id}`);
        } catch (txnErr) {
          logger.error(`[Webhook] Failed to create transaction record: ${txnErr.message}`);
        }
      }

      // Handle successful payment events
      if (newStatus === 'success') {
        // Check if it's a draft payment
        if (payment.metadata && payment.metadata.draftId) {
          const draftId = payment.metadata.draftId;
          const draft = await ApplicationDraft.findById(draftId);
          if (draft && draft.paymentStatus !== 'paid') {
            draft.paymentStatus = 'paid';
            draft.paymentId = payment._id;
            await draft.save();
            logger.info(`[Webhook] Application draft ${draftId} payment status marked as paid`);

            // Auto-submit draft to ensure applications are created even if browser closes
            try {
              const draftService = require('./draft.service');
              await draftService.submitDraft(payment.userId, draftId);
              logger.info(`[Webhook] Application draft ${draftId} auto-submitted successfully`);
            } catch (submitErr) {
              logger.error(`[Webhook] Auto-submit failed for draft ${draftId}: ${submitErr.message}`);
            }
          }
        } 
        
        // Check if it's a single application payment
        if (payment.applicationId) {
          await Application.findByIdAndUpdate(payment.applicationId, { paymentStatus: 'paid' });
          logger.info(`[Webhook] Application ${payment.applicationId} marked as paid`);
        }

        // Send email confirmation to the student
        try {
          const user = await User.findById(payment.userId).select('name email');
          if (user) {
            await emailService.sendEmail(
              user.email,
              'Payment Confirmed — CollegeLauncher',
              `<p>Dear <strong>${user.name}</strong>,</p>
               <p>Your payment of <strong>Rs. ${payment.amount || amount}</strong> has been confirmed successfully.</p>
               <p>Transaction ID: <strong>${paymentId}</strong></p>
               <p style="color: #6b7280; font-size: 13px;">— CollegeLauncher Team</p>`
            );
          }
        } catch (mailErr) {
          logger.error(`[Webhook] Failed to send email confirmation: ${mailErr.message}`);
        }

        // Auto-create commissions for agent referrals
        try {
          const commissionResult = await financeService.createCommissionsForPayment(payment._id);
          logger.info(`[Webhook] Commission creation result: ${JSON.stringify(commissionResult)}`);
        } catch (commErr) {
          logger.error(`[Webhook] Commission creation failed: ${commErr.message}`);
        }
      }
    }

    return res.status(200).json({ success: true, message: 'Webhook processed successfully' });
  } catch (error) {
    logger.error('[Webhook] Internal error processing webhook:', error);
    return res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

module.exports = {
  handleWebhook
};
