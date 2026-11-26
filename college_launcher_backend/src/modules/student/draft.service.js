const mongoose = require('mongoose');
const Student = require('../../database/models/Student');
const College = require('../../database/models/College');
const Application = require('../../database/models/Application');
const Payment = require('../../database/models/Payment');
const ApplicationDraft = require('../../database/models/ApplicationDraft');
const User = require('../../database/models/User');
const { AuditLog, AUDIT_ACTIONS, AUDIT_TYPES } = require('../../database/models/AuditLog');
const logger = require('../../config/logger');

const DEFAULT_APPLICATION_FEE = 500; // 500 INR per college

class DraftService {
  /**
   * Create or update a student's application draft (Max 10 colleges)
   */
  async createOrUpdateDraft(userId, items) {
    if (!items || !Array.isArray(items)) {
      throw { message: 'Items array is required.', statusCode: 400 };
    }

    // Find student
    const student = await Student.findOne({ userId });
    if (!student) {
      throw { message: 'Complete your student profile before creating a draft.', statusCode: 400 };
    }

    if (items.length === 0) {
      await ApplicationDraft.deleteOne({ studentId: student._id, isSubmitted: false });
      logger.info(`[DraftService] Deleted empty draft for student ${student._id}`);
      return { items: [], totalAmount: 0, paymentStatus: 'pending' };
    }

    // Deduplicate items by collegeId and course (matching submitDraft uniqueness rule) before totalAmount is computed
    const uniqueItemsMap = new Map();
    for (const it of items) {
      if (it && it.collegeId) {
        const itemCourse = (it.course || '').trim().toLowerCase();
        const key = it.collegeId.toString() + '__' + itemCourse;
        if (!uniqueItemsMap.has(key)) {
          uniqueItemsMap.set(key, it);
        }
      }
    }
    const sanitizedItems = Array.from(uniqueItemsMap.values());

    if (sanitizedItems.length > 10) {
      throw { message: 'Draft can contain a maximum of 10 colleges.', statusCode: 400 };
    }

    const processedItems = [];
    const collegeIds = sanitizedItems.map(i => i.collegeId);

    // Verify all colleges exist, are approved, and not deleted
    const colleges = await College.find({
      _id: { $in: collegeIds },
      isDeleted: false,
      status: 'approved'
    });

    const uniqueCollegeIds = new Set(collegeIds.map(id => id.toString()));
    if (colleges.length !== uniqueCollegeIds.size) {
      throw { message: 'One or more colleges are not found or not accepting applications.', statusCode: 404 };
    }

    // Check courses offered by colleges
    const collegeMap = new Map(colleges.map(c => [c._id.toString(), c]));
    for (const item of sanitizedItems) {
      const college = collegeMap.get(item.collegeId.toString());
      const courseExists = college.courses.some(
        c => c.name.toLowerCase() === item.course.trim().toLowerCase()
      );
      if (!courseExists) {
        throw {
          message: `Course "${item.course}" is not offered by ${college.name}.`,
          statusCode: 400
        };
      }

      // Check if student has already applied to this college/course
      const existingApp = await Application.findOne({
        studentId: student._id,
        collegeId: item.collegeId,
        course: item.course.trim(),
        isDeleted: false
      });
      if (existingApp) {
        throw {
          message: `You have already applied to ${college.name} for ${item.course}.`,
          statusCode: 409
        };
      }

      processedItems.push({
        collegeId: item.collegeId,
        course: item.course.trim(),
        notes: item.notes || '',
        applicationFee: DEFAULT_APPLICATION_FEE
      });
    }

    // (colleges * 500) + 99 as per design flow diagram
    const totalAmount = (processedItems.length * DEFAULT_APPLICATION_FEE) + 99;

    // Find if there is an unsubmitted draft
    let draft = await ApplicationDraft.findOne({ studentId: student._id, isSubmitted: false });
    if (draft) {
      draft.items = processedItems;
      draft.totalAmount = totalAmount;
      draft.paymentStatus = 'pending';
      draft.paymentId = null;
      await draft.save();
      logger.info(`[DraftService] Updated draft ${draft._id} for student ${student._id}`);
    } else {
      draft = await ApplicationDraft.create({
        studentId: student._id,
        items: processedItems,
        totalAmount,
        paymentStatus: 'pending'
      });
      logger.info(`[DraftService] Created new draft ${draft._id} for student ${student._id}`);
    }

    return draft;
  }

  /**
   * Get the active (unsubmitted) draft for a student
   */
  async getActiveDraft(userId) {
    const student = await Student.findOne({ userId });
    if (!student) {
      throw { message: 'Student profile not found.', statusCode: 404 };
    }
    const draft = await ApplicationDraft.findOne({ studentId: student._id, isSubmitted: false })
      .populate({
        path: 'items.collegeId',
        select: 'name slug logo description type location city state courses facilities ranking rating establishedYear totalStudents'
      })
      .lean();
    return draft;
  }

  /**
   * Get draft details populated with college information
   */
  async getDraftSummary(userId, draftId) {
    const student = await Student.findOne({ userId });
    if (!student) {
      throw { message: 'Student profile not found.', statusCode: 404 };
    }

    const draft = await ApplicationDraft.findOne({
      _id: draftId,
      studentId: student._id
    })
      .populate('items.collegeId', 'name logo location type accreditation campusSize')
      .populate('paymentId');

    if (!draft) {
      throw { message: 'Application draft not found.', statusCode: 404 };
    }

    const user = await User.findById(userId).select('name email phone');

    return {
      draft,
      studentProfile: student,
      user
    };
  }

  /**
   * Helper to retrieve active Razorpay keys from DB settings or environment
   */
  async getRazorpayKeys() {
    let keyId = process.env.RAZORPAY_KEY_ID;
    let keySecret = process.env.RAZORPAY_KEY_SECRET;

    try {
      const PaymentGatewaySettings = require('../../database/models/PaymentGatewaySettings');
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

  /**
   * Create Razorpay Payment Order for a Draft
   */
  async createDraftPaymentOrder(userId, draftId) {
    const student = await Student.findOne({ userId });
    if (!student) {
      throw { message: 'Student profile not found.', statusCode: 404 };
    }

    const draft = await ApplicationDraft.findOne({
      _id: draftId,
      studentId: student._id,
      isSubmitted: false
    });

    if (!draft) {
      throw { message: 'Application draft not found or already submitted.', statusCode: 404 };
    }

    if (draft.paymentStatus === 'paid') {
      throw { message: 'Draft is already paid.', statusCode: 400 };
    }

    if (draft.totalAmount <= 0) {
      throw { message: 'Invalid payment amount.', statusCode: 400 };
    }

    const { keyId, keySecret } = await this.getRazorpayKeys();
    let razorpayOrder = null;
    try {
      const Razorpay = require('razorpay');
      const razorpay = new Razorpay({
        key_id: keyId,
        key_secret: keySecret
      });
      razorpayOrder = await razorpay.orders.create({
        amount: draft.totalAmount * 100, // in paise
        currency: 'INR',
        receipt: 'rcpt_draft_' + draftId + '_' + Date.now(),
        notes: { draftId: draftId.toString(), studentId: student._id.toString() }
      });
    } catch (rzpErr) {
      logger.error('[DraftService] Razorpay order creation failed:', rzpErr);
      const errorMsg = rzpErr.error?.description || rzpErr.message || (typeof rzpErr === 'string' ? rzpErr : 'Check if Razorpay API keys are configured correctly in backend .env');
      throw { message: 'Payment gateway error: ' + errorMsg, statusCode: 500 };
    }

    const payment = await Payment.create({
      userId,
      amount: draft.totalAmount,
      currency: 'INR',
      status: 'pending',
      razorpayOrderId: razorpayOrder.id,
      paymentType: 'application_fee',
      gateway: 'razorpay',
      metadata: { draftId: draft._id }
    });

    draft.paymentId = payment._id;
    await draft.save();

    const profile = await User.findById(userId).select('name email phone');

    return {
      orderId: razorpayOrder.id,
      amount: razorpayOrder.amount,
      currency: razorpayOrder.currency,
      key: keyId,
      paymentId: payment._id,
      prefill: {
        name: profile?.name || '',
        email: profile?.email || '',
        contact: profile?.phone || ''
      }
    };
  }

  /**
   * Verify Draft Payment immediately using Razorpay Signature
   */
  async verifyDraftPayment(userId, draftId, verifyData) {
    const { razorpayOrderId, razorpayPaymentId, razorpaySignature, paymentId } = verifyData;

    const student = await Student.findOne({ userId });
    if (!student) {
      throw { message: 'Student profile not found.', statusCode: 404 };
    }

    const draft = await ApplicationDraft.findOne({
      _id: draftId,
      studentId: student._id,
      isSubmitted: false
    });

    if (!draft) {
      throw { message: 'Application draft not found or already submitted.', statusCode: 404 };
    }

    // Security: Bind payment strictly to the draft
    if (!draft.paymentId) {
      throw { message: 'No payment order associated with this draft.', statusCode: 400 };
    }
    const targetPaymentId = draft.paymentId;
    if (!targetPaymentId) {
      throw { message: 'No payment order associated with this draft.', statusCode: 400 };
    }

    const payment = await Payment.findOne({ _id: targetPaymentId, userId });
    if (!payment) {
      throw { message: 'Payment record not found.', statusCode: 404 };
    }

    // Security: Validate razorpayOrderId strictly matches this payment order
    if (payment.razorpayOrderId !== razorpayOrderId) {
      throw { message: 'Order mismatch: Payment signature does not belong to this draft.', statusCode: 400 };
    }

    // Verify signature using shared paymentService timing-safe check (FIX 3: before idempotency check)
    const paymentService = require('../../shared-services/payment.service');
    const isValid = await paymentService.verifyPaymentSignature(razorpayOrderId, razorpayPaymentId, razorpaySignature);
    if (!isValid) {
      // FIX 2: Invalid signature: throw 400 only. Do NOT change payment.status.
      throw { message: 'Payment verification failed. Invalid signature.', statusCode: 400 };
    }

    // FIX 3: Idempotent return only after signature verification passes
    if (payment.status === 'success' && draft.paymentStatus === 'paid') {
      return { draft, verified: true, message: 'Payment already verified.' };
    }

    // Security: Verify amount and currency paid with Razorpay API (fail-closed)
    const expectedPaise = Math.round(payment.amount * 100);
    let rzpOrder;
    try {
      const paymentService = require('../../shared-services/payment.service');
      rzpOrder = await paymentService.fetchOrder(razorpayOrderId);
    } catch (fetchErr) {
      logger.error('[DraftService] Failed to fetch order from Razorpay: ' + fetchErr.message);
      throw {
        message: 'Unable to verify order with payment gateway at this time. Please retry in a few moments.',
        statusCode: 502,
      };
    }

    if (!rzpOrder) {
      throw {
        message: 'Order details could not be retrieved from payment gateway.',
        statusCode: 502,
      };
    }

    // FIX 2: Do NOT set 'failed'. Set payment.metadata.needsReview = true, log error with order ID, and throw 400
    if (rzpOrder.status !== 'paid' && (typeof rzpOrder.amount_paid !== 'number' || rzpOrder.amount_paid < expectedPaise)) {
      payment.metadata = {
        ...(payment.metadata || {}),
        needsReview: true,
        reviewReason: 'Order not paid in full',
        razorpayAmount: rzpOrder.amount,
        razorpayAmountPaid: rzpOrder.amount_paid,
        razorpayCurrency: rzpOrder.currency,
        razorpayStatus: rzpOrder.status,
      };
      payment.markModified('metadata');
      await payment.save();
      logger.error('[DraftService] Order not paid in full for order ID: ' + razorpayOrderId);
      throw { message: 'Payment verification failed: Order is not paid in full.', statusCode: 400 };
    }
    if (typeof rzpOrder.amount === 'number' && rzpOrder.amount !== expectedPaise) {
      payment.metadata = {
        ...(payment.metadata || {}),
        needsReview: true,
        reviewReason: 'Order amount mismatch',
        razorpayAmount: rzpOrder.amount,
        razorpayCurrency: rzpOrder.currency,
      };
      payment.markModified('metadata');
      await payment.save();
      logger.error('[DraftService] Payment amount mismatch for order ID: ' + razorpayOrderId);
      throw { message: 'Payment amount mismatch: Order amount does not match draft total.', statusCode: 400 };
    }
    if (rzpOrder.currency && rzpOrder.currency.toUpperCase() !== (payment.currency || 'INR').toUpperCase()) {
      payment.metadata = {
        ...(payment.metadata || {}),
        needsReview: true,
        reviewReason: 'Currency mismatch',
        razorpayAmount: rzpOrder.amount,
        razorpayCurrency: rzpOrder.currency,
      };
      payment.markModified('metadata');
      await payment.save();
      logger.error('[DraftService] Payment currency mismatch for order ID: ' + razorpayOrderId);
      throw { message: 'Payment currency mismatch.', statusCode: 400 };
    }

    payment.status = 'success';
    payment.razorpayPaymentId = razorpayPaymentId;
    payment.razorpaySignature = razorpaySignature;
    payment.paymentId = razorpayPaymentId;
    payment.paidAt = new Date();
    await payment.save();

    draft.paymentStatus = 'paid';
    draft.paymentId = payment._id;
    await draft.save();

    // Auto-submit draft to ensure applications are created even if client disconnects
    try {
      await this.submitDraft(userId, draftId);
      logger.info(`[DraftService] Auto-submitted draft ${draftId} during verification`);
    } catch (submitErr) {
      logger.error(`[DraftService] Auto-submit failed during verification for draft ${draftId}: ${submitErr.message}`);
    }

    // Send confirmation email & WhatsApp
    try {
      const emailService = require('../../shared-services/email.service');
      const whatsappService = require('../../shared-services/whatsapp.service');
      const user = await User.findById(userId).select('name email phone');
      if (user?.email) {
        await emailService.sendEmail(
          user.email,
          'Payment Confirmed — CollegeLauncher',
          `<p>Dear <strong>${user.name}</strong>, your payment of Rs. ${payment.amount} for your application draft has been confirmed.</p>`
        );
      }
      if (user?.phone) {
        whatsappService.sendPaymentReceipt(user.phone, user.name, payment.amount, payment.paymentId || draftId)
          .catch(err => logger.error('[DraftService WhatsApp Error]:', err.message));
      }
    } catch (e) { /* non-blocking */ }

    return { draft, verified: true, message: 'Draft payment verified successfully.' };
  }

  /**
   * Submit draft applications (bulk create actual Application records)
   */
  async submitDraft(userId, draftId) {
    const student = await Student.findOne({ userId });
    if (!student) {
      throw { message: 'Student profile not found.', statusCode: 404 };
    }

    const draft = await ApplicationDraft.findOne({
      _id: draftId,
      studentId: student._id
    });

    if (!draft) {
      throw { message: 'Application draft not found.', statusCode: 404 };
    }

    if (draft.isSubmitted) {
      const apps = await Application.find({ studentId: student._id, isDeleted: false })
        .populate('collegeId', 'name logo location');
      const draftCollegeIds = draft.items.map(i => i.collegeId.toString());
      const relatedApps = apps.filter(a => draftCollegeIds.includes(a.collegeId._id.toString()));
      return {
        message: 'Applications already submitted.',
        applications: relatedApps
      };
    }

    if (draft.paymentStatus !== 'paid' && draft.totalAmount > 0) {
      throw { message: 'Payment is pending. Please pay the fees before submitting.', statusCode: 402 };
    }

    const session = await mongoose.startSession();
    session.startTransaction();

    try {
      const createdApplications = [];

      for (const item of draft.items) {
        // Double check for duplicate to ensure idempotency/prevent concurrency issues
        const existingApp = await Application.findOne({
          studentId: student._id,
          collegeId: item.collegeId,
          course: item.course,
          isDeleted: false
        }).session(session);

        if (existingApp) {
          logger.warn(`Application for college ${item.collegeId} course ${item.course} already exists, skipping.`);
          continue;
        }

        // Create application
        const app = await Application.create([{
          studentId: student._id,
          collegeId: item.collegeId,
          course: item.course,
          notes: item.notes || '',
          applicationFee: item.applicationFee,
          paymentStatus: draft.totalAmount > 0 ? 'paid' : 'pending',
          status: 'pending',
          referredBy: student.referredBy || null,
          statusHistory: [{ status: 'pending', updatedAt: new Date(), remarks: 'Application submitted via multi-college draft' }]
        }], { session });

        createdApplications.push(app[0]);

        // Audit Log
        await AuditLog.create([{
          userId,
          action: AUDIT_ACTIONS.CREATED,
          type: AUDIT_TYPES.APPLICATIONS,
          metadata: { collegeId: item.collegeId, course: item.course, applicationId: app[0]._id },
          ipAddress: 'system'
        }], { session });
      }

      if (createdApplications.length > 0) {
        // If there was a payment, we can also link the payment to the first application, 
        // or just keep it linked via draftId in the payment metadata
        if (draft.paymentId) {
          // Link application IDs back to the Payment metadata if we want
          await Payment.findByIdAndUpdate(draft.paymentId, {
            $set: { 'metadata.applicationIds': createdApplications.map(a => a._id) }
          }).session(session);
        }
      }

      // Mark draft as submitted
      draft.isSubmitted = true;
      draft.submittedAt = new Date();
      await draft.save({ session });

      await session.commitTransaction();
      session.endSession();

      // Trigger auto-commission creation for draft payments
      if (draft.paymentId) {
        try {
          const financeService = require('../finance/finance.service');
          await financeService.createCommissionsForPayment(draft.paymentId);
          logger.info(`[DraftService] Triggered commission creation for payment: ${draft.paymentId}`);
        } catch (commErr) {
          logger.error(`[DraftService] Commission creation failed for draft ${draftId}: ${commErr.message}`);
        }
      }

      // Trigger non-blocking email notifications after transaction commits
      const emailService = require('../../shared-services/email.service');
      const user = await User.findById(userId).select('name email');
      if (user) {
        for (const app of createdApplications) {
          try {
            const college = await College.findById(app.collegeId).select('name');
            await emailService.sendApplicationConfirmation(
              user.email,
              user.name,
              college.name,
              app.course
            );
          } catch (e) {
            logger.error(`[DraftService] Email failed for application ${app._id}: ${e.message}`);
          }
        }
      }

      return {
        message: 'Applications submitted successfully.',
        applications: createdApplications
      };
    } catch (err) {
      await session.abortTransaction();
      session.endSession();
      throw err;
    }
  }
}

const draftService = new DraftService();
draftService.DEFAULT_APPLICATION_FEE = DEFAULT_APPLICATION_FEE;
module.exports = draftService;
