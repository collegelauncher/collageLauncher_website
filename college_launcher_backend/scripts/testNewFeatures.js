/**
 * Test Script: Webhook, Multi-College Draft, and College Reviews
 */

require('dotenv').config();
const mongoose = require('mongoose');
const Module = require('module');

// Mock Razorpay dependency globally before requiring service files
const mockRazorpay = {
  orders: {
    create: async (params) => {
      return {
        id: 'order_' + Math.random().toString(36).substring(7),
        amount: params.amount,
        currency: params.currency || 'INR'
      };
    }
  }
};
const originalRequire = Module.prototype.require;
Module.prototype.require = function(...args) {
  if (args[0] === 'razorpay') {
    return function() {
      return mockRazorpay;
    };
  }
  return originalRequire.apply(this, args);
};

const College = require('../src/database/models/College');
const User = require('../src/database/models/User');
const Student = require('../src/database/models/Student');
const Application = require('../src/database/models/Application');
const Payment = require('../src/database/models/Payment');
const ApplicationDraft = require('../src/database/models/ApplicationDraft');
const Review = require('../src/database/models/Review');
const { AuditLog, AUDIT_ACTIONS, AUDIT_TYPES } = require('../src/database/models/AuditLog');
const connectDB = require('../src/config/db');

const draftService = require('../src/modules/student/draft.service');
const webhookController = require('../src/modules/student/webhook.controller');
const publicRouter = require('../src/modules/public/public.routes');

const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m'
};

const log = {
  success: msg => console.log(`${colors.green}✓ ${msg}${colors.reset}`),
  error: msg => console.log(`${colors.red}✗ ${msg}${colors.reset}`),
  info: msg => console.log(`${colors.blue}ℹ ${msg}${colors.reset}`),
  test: msg => console.log(`${colors.cyan}━ ${msg}${colors.reset}`),
  header: msg => console.log(`\n${colors.yellow}═══ ${msg} ═══${colors.reset}\n`)
};

let testResults = {
  passed: 0,
  failed: 0,
  tests: []
};

const assert = (condition, testName, expected, actual) => {
  if (condition) {
    log.success(testName);
    testResults.passed++;
    testResults.tests.push({ name: testName, status: 'PASS' });
  } else {
    log.error(`${testName} | Expected: ${JSON.stringify(expected)}, Got: ${JSON.stringify(actual)}`);
    testResults.failed++;
    testResults.tests.push({ name: testName, status: 'FAIL', expected, actual });
  }
};

async function runTests() {
  let studentUser = null;
  let studentProfile = null;
  let colleges = [];
  let draftId = null;
  let razorpayOrderId = null;
  let razorpayPaymentId = 'pay_test123456';
  let paymentId = null;

  try {
    // ════════════════════════════════════════════
    // SETUP: Connect to MongoDB
    // ════════════════════════════════════════════
    log.header('SETUP: Connecting to MongoDB');
    await connectDB();
    log.success('MongoDB connected');

    // Make sure Razorpay secret is set for tests
    process.env.RAZORPAY_KEY_SECRET = process.env.RAZORPAY_KEY_SECRET || 'test_key_secret';
    process.env.RAZORPAY_WEBHOOK_SECRET = process.env.RAZORPAY_WEBHOOK_SECRET || 'test_webhook_secret';

    // ════════════════════════════════════════════
    // SETUP: Create Test User, Student, and Colleges
    // ════════════════════════════════════════════
    log.header('SETUP: Creating Test Data');
    
    // Create student user
    studentUser = await User.create({
      name: 'Test Student',
      email: `student-${Date.now()}@test.com`,
      phone: `98765${Date.now().toString().slice(-5)}`,
      password: 'studentpass123',
      role: 'student',
      isActive: true,
      isVerified: true
    });
    log.info(`Test Student User created: ${studentUser._id}`);

    // Create student profile
    studentProfile = await Student.create({
      userId: studentUser._id,
      dateOfBirth: new Date(2002, 5, 15),
      gender: 'male',
      address: {
        city: 'Delhi',
        state: 'Delhi',
        pincode: '110001'
      },
      academicDetails: {
        tenth: { percentage: 85 },
        twelfth: { percentage: 82 }
      }
    });
    log.info(`Test Student Profile created: ${studentProfile._id}`);

    // Create two test colleges
    const adminUser = await User.findOne({ role: 'super_admin' }) || studentUser;
    
    for (let i = 1; i <= 2; i++) {
      const college = await College.create({
        name: `Mock College ${i} ${Date.now()}`,
        email: `mockcollege${i}@test.com`,
        phone: '1234567890',
        status: 'approved',
        createdBy: adminUser._id,
        courses: [
          {
            name: 'Bachelor of Technology',
            duration: '4 years',
            fees: 200000,
            seats: 60,
            mode: 'full_time'
          }
        ]
      });
      colleges.push(college);
      log.info(`Mock College ${i} created: ${college.name} (${college._id})`);
    }

    // ════════════════════════════════════════════
    // TEST 1: CREATE MULTI-COLLEGE DRAFT
    // ════════════════════════════════════════════
    log.header('TEST 1: CREATE MULTI-COLLEGE DRAFT');
    try {
      const draftItems = colleges.map(c => ({
        collegeId: c._id,
        course: 'Bachelor of Technology',
        notes: `Applying to ${c.name}`
      }));

      const draft = await draftService.createOrUpdateDraft(studentUser._id, draftItems);
      draftId = draft._id;

      assert(draft._id !== undefined, 'Draft created successfully', 'ObjectId', typeof draft._id);
      assert(draft.items.length === 2, 'Draft contains 2 colleges', 2, draft.items.length);
      assert(draft.totalAmount === 1099, 'Total fee calculated correctly (1099 INR)', 1099, draft.totalAmount);
      assert(draft.paymentStatus === 'pending', 'Initial payment status is pending', 'pending', draft.paymentStatus);
    } catch (e) {
      log.error(`CREATE DRAFT failed: ${e.message}`);
      testResults.failed++;
    }

    // ════════════════════════════════════════════
    // TEST 2: GET DRAFT SUMMARY
    // ════════════════════════════════════════════
    log.header('TEST 2: GET DRAFT SUMMARY');
    try {
      const summary = await draftService.getDraftSummary(studentUser._id, draftId);
      assert(summary.draft._id.toString() === draftId.toString(), 'Draft ID matches in summary', draftId.toString(), summary.draft._id.toString());
      assert(summary.draft.items[0].collegeId.name !== undefined, 'College details populated in items', true, summary.draft.items[0].collegeId.name !== undefined);
      assert(summary.user.email === studentUser.email, 'User email included in summary', studentUser.email, summary.user.email);
    } catch (e) {
      log.error(`GET DRAFT SUMMARY failed: ${e.message}`);
      testResults.failed++;
    }

    // ════════════════════════════════════════════
    // TEST 3: CREATE DRAFT PAYMENT ORDER
    // ════════════════════════════════════════════
    log.header('TEST 3: CREATE DRAFT PAYMENT ORDER');
    try {
      const order = await draftService.createDraftPaymentOrder(studentUser._id, draftId);
      razorpayOrderId = order.orderId;
      paymentId = order.paymentId;

      assert(order.orderId.startsWith('order_'), 'Razorpay order ID generated', true, order.orderId.startsWith('order_'));
      assert(order.amount === 109900, 'Order amount in paise (1099 * 100)', 109900, order.amount);
      assert(order.paymentId !== undefined, 'Payment record ID returned', true, order.paymentId !== undefined);

      const paymentRec = await Payment.findById(paymentId);
      assert(paymentRec.status === 'pending', 'Payment record status is pending', 'pending', paymentRec.status);
      assert(paymentRec.metadata.draftId.toString() === draftId.toString(), 'Payment metadata links to draftId', draftId.toString(), paymentRec.metadata.draftId.toString());
    } catch (e) {
      log.error(`CREATE DRAFT PAYMENT ORDER failed: ${e.message}`);
      testResults.failed++;
    }

    // ════════════════════════════════════════════
    // TEST 4: VERIFY DRAFT PAYMENT SIGNATURE
    // ════════════════════════════════════════════
    log.header('TEST 4: VERIFY DRAFT PAYMENT SIGNATURE');
    try {
      // Calculate valid signature
      const crypto = require('crypto');
      const text = razorpayOrderId + '|' + razorpayPaymentId;
      const signature = crypto
        .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
        .update(text)
        .digest('hex');

      const verifyData = {
        razorpayOrderId,
        razorpayPaymentId,
        razorpaySignature: signature,
        paymentId
      };

      const result = await draftService.verifyDraftPayment(studentUser._id, draftId, verifyData);
      assert(result.verified === true, 'Payment verified successfully', true, result.verified);
      assert(result.draft.paymentStatus === 'paid', 'Draft paymentStatus marked as paid', 'paid', result.draft.paymentStatus);

      const paymentRec = await Payment.findById(paymentId);
      assert(paymentRec.status === 'success', 'Payment record status updated to success', 'success', paymentRec.status);
    } catch (e) {
      log.error(`VERIFY DRAFT PAYMENT failed: ${e.message}`);
      testResults.failed++;
    }

    // ════════════════════════════════════════════
    // TEST 5: SUBMIT DRAFT
    // ════════════════════════════════════════════
    log.header('TEST 5: SUBMIT DRAFT');
    try {
      const result = await draftService.submitDraft(studentUser._id, draftId);
      assert(result.applications.length === 2, 'Created 2 Application records', 2, result.applications.length);
      assert(result.applications[0].paymentStatus === 'paid', 'Application paymentStatus is paid', 'paid', result.applications[0].paymentStatus);
      
      const updatedDraft = await ApplicationDraft.findById(draftId);
      assert(updatedDraft.isSubmitted === true, 'Draft is marked as submitted', true, updatedDraft.isSubmitted);

      // Verify Audit Log entries
      const logs = await AuditLog.find({ userId: studentUser._id, action: AUDIT_ACTIONS.CREATED });
      assert(logs.length >= 2, 'Audit logs created for applications', true, logs.length >= 2);
    } catch (e) {
      log.error(`SUBMIT DRAFT failed: ${e.message}`);
      testResults.failed++;
    }

    // ════════════════════════════════════════════
    // TEST 6: RAZORPAY WEBHOOK (payment.captured)
    // ════════════════════════════════════════════
    log.header('TEST 6: RAZORPAY WEBHOOK (payment.captured)');
    try {
      // Let's test webhook for a single application payment.
      // Create a new application
      const newApp = await Application.create({
        studentId: studentProfile._id,
        collegeId: colleges[0]._id,
        course: 'Master of Business Administration',
        applicationFee: 1000,
        paymentStatus: 'pending'
      });

      const webhookOrderId = 'order_webhook_' + Date.now();

      const newPayment = await Payment.create({
        userId: studentUser._id,
        applicationId: newApp._id,
        amount: 1000,
        currency: 'INR',
        status: 'pending',
        razorpayOrderId: webhookOrderId,
        paymentType: 'application_fee',
        gateway: 'razorpay'
      });

      const webhookPaymentId = 'pay_webhook_' + Date.now();

      // Mock webhook raw payload
      const webhookPayload = {
        event: 'payment.captured',
        payload: {
          payment: {
            entity: {
              id: webhookPaymentId,
              order_id: webhookOrderId,
              amount: 100000,
              status: 'captured'
            }
          }
        }
      };

      const rawBodyString = JSON.stringify(webhookPayload);
      
      // Calculate webhook signature
      const crypto = require('crypto');
      const signature = crypto
        .createHmac('sha256', process.env.RAZORPAY_WEBHOOK_SECRET)
        .update(rawBodyString)
        .digest('hex');

      // Call handleWebhook
      const req = {
        headers: {
          'x-razorpay-signature': signature
        },
        body: Buffer.from(rawBodyString)
      };

      let responseStatusCode = null;
      let responseJsonData = null;
      
      const res = {
        status: function(code) {
          responseStatusCode = code;
          return this;
        },
        json: function(data) {
          responseJsonData = data;
          return this;
        }
      };

      await webhookController.handleWebhook(req, res);
      
      assert(responseStatusCode === 200, 'Webhook response status code is 200', 200, responseStatusCode);
      assert(responseJsonData.success === true, 'Webhook response success is true', true, responseJsonData.success);

      // Verify payment and application updates in DB
      const updatedPayment = await Payment.findById(newPayment._id);
      assert(updatedPayment.status === 'success', 'Webhook updated payment status to success', 'success', updatedPayment.status);
      assert(updatedPayment.razorpayPaymentId === webhookPaymentId, 'Webhook set correct razorpay payment ID', webhookPaymentId, updatedPayment.razorpayPaymentId);

      const updatedApp = await Application.findById(newApp._id);
      assert(updatedApp.paymentStatus === 'paid', 'Webhook marked application paymentStatus as paid', 'paid', updatedApp.paymentStatus);
    } catch (e) {
      log.error(`WEBHOOK failed: ${e.message}`);
      testResults.failed++;
    }

    // ════════════════════════════════════════════
    // TEST 7: POST COLLEGE REVIEW
    // ════════════════════════════════════════════
    log.header('TEST 7: POST COLLEGE REVIEW');
    try {
      // Find route handler in public routes
      const route = publicRouter.stack.find(
        s => s.route && s.route.path === '/colleges/:id/reviews' && s.route.methods.post
      );

      if (!route) {
        throw new Error('Review route handler not found in public.routes.js');
      }

      // The last element of route's stack is the handler itself (others are verifyToken, authorize)
      const reviewHandler = route.route.stack[route.route.stack.length - 1].handle;

      // Mock request and response
      const req = {
        params: { id: colleges[0]._id.toString() },
        body: { rating: 5, comment: 'Excellent college infrastructure!' },
        user: { _id: studentUser._id }
      };

      let responseStatusCode = null;
      let responseJsonData = null;

      const res = {
        status: function(code) {
          responseStatusCode = code;
          return this;
        },
        json: function(data) {
          responseJsonData = data;
          return this;
        }
      };

      // Invoke route handler directly
      await reviewHandler(req, res, (err) => {
        if (err) throw err;
      });

      assert(responseStatusCode === 201 || responseStatusCode === 200, 'Review endpoint responded with success code', '201 or 200', responseStatusCode);
      
      // Verify Review was created in DB
      const reviewRec = await Review.findOne({ studentId: studentProfile._id, collegeId: colleges[0]._id });
      assert(reviewRec !== null, 'Review record created in database', true, reviewRec !== null);
      assert(reviewRec.rating === 5, 'Review rating matches', 5, reviewRec.rating);
      assert(reviewRec.comment === 'Excellent college infrastructure!', 'Review comment matches', 'Excellent college infrastructure!', reviewRec.comment);

      // Verify College rating updates
      const updatedCollege = await College.findById(colleges[0]._id);
      assert(updatedCollege.reviews.length === 1, 'College reviews array updated', 1, updatedCollege.reviews.length);
      assert(updatedCollege.reviews[0].reviewerName === 'Test Student', 'Reviewer name matches student name', 'Test Student', updatedCollege.reviews[0].reviewerName);
      assert(updatedCollege.overallRating === 5, 'College overallRating recalculated correctly', 5, updatedCollege.overallRating);
    } catch (e) {
      log.error(`POST REVIEW failed: ${e.message}`);
      testResults.failed++;
    }

    // ════════════════════════════════════════════
    // CLEANUP
    // ════════════════════════════════════════════
    log.header('CLEANUP: Deleting Test Data');
    if (studentUser) {
      await User.deleteOne({ _id: studentUser._id });
    }
    if (studentProfile) {
      await Student.deleteOne({ _id: studentProfile._id });
    }
    for (const c of colleges) {
      await College.deleteOne({ _id: c._id });
    }
    if (draftId) {
      await ApplicationDraft.deleteOne({ _id: draftId });
    }
    if (paymentId) {
      await Payment.deleteOne({ _id: paymentId });
    }
    await Review.deleteMany({ studentId: studentProfile ? studentProfile._id : null });
    log.success('Cleanup completed successfully');

  } catch (e) {
    log.error(`Fatal error during test run: ${e.message}`);
    console.error(e);
  } finally {
    // ════════════════════════════════════════════
    // FINAL REPORT
    // ════════════════════════════════════════════
    log.header('TEST SUMMARY');
    console.log(`${colors.green}Passed: ${testResults.passed}${colors.reset}`);
    console.log(`${colors.red}Failed: ${testResults.failed}${colors.reset}`);
    console.log(`Total: ${testResults.passed + testResults.failed}`);
    
    if (testResults.failed === 0) {
      log.success('\n🎉 ALL NEW FEATURES TESTED AND PASSED SUCCESSFULLY!');
    } else {
      log.error(`\n⚠️  ${testResults.failed} test(s) failed`);
    }

    await mongoose.connection.close();
    process.exit(testResults.failed === 0 ? 0 : 1);
  }
}

runTests();
