// src/modules/student/student.service.js
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../../database/models/User');
const Student = require('../../database/models/Student');
const College = require('../../database/models/College');
const Application = require('../../database/models/Application');
const ApplicationDraft = require('../../database/models/ApplicationDraft');
const Payment = require('../../database/models/Payment');
const KYC = require('../../database/models/KYC');
const Document = require('../../database/models/Document');
const Ticket = require('../../database/models/Ticket');
const Notification = require('../../database/models/Notification');
const { applyPaginationAndFilter, paginatedResponse } = require('../../common/utils/pagination');
const { generateOTP, hashOTP, isValidObjectId } = require('../../common/utils/helpers');
const { ROLES } = require('../../config/constants');
const { AuditLog, AUDIT_ACTIONS, AUDIT_TYPES } = require('../../database/models/AuditLog');
const financeService = require('../../modules/finance/finance.service');

class StudentService {
  /**
   * Helper: Get student profile with userId
   * @param {string} userId - The user ID
   * @returns {Promise<Object>} Student profile with populated user data
   */
  async getStudentProfile(userId) {
    if (!isValidObjectId(userId)) {
      throw { message: 'Invalid user ID.', statusCode: 400 };
    }

    let student = await Student.findOne({ userId })
      .populate('userId', 'name email phone avatar isVerified kycStatus isActive');

    if (!student) {
      const user = await User.findById(userId);
      if (user && user.role === 'student') {
        await Student.create({ userId });
        student = await Student.findOne({ userId })
          .populate('userId', 'name email phone avatar isVerified kycStatus isActive');
      }
    }

    if (!student) {
      throw { message: 'Student profile not found.', statusCode: 404 };
    }

    return student;
  }

  /**
   * Get my profile
   * @param {string} userId - The user ID
   * @returns {Promise<Object>} Student profile
   */
  async getMyProfile(userId) {
    return this.getStudentProfile(userId);
  }

  async getMyAcademicProfile(userId) {
    const student = await this.getStudentProfile(userId);
    return student.academicDetails || {};
  }

  async updateMyAcademicProfile(userId, updateData) {
    if (!isValidObjectId(userId)) {
      throw { message: 'Invalid user ID.', statusCode: 400 };
    }

    // Build nested updates using dot notation for proper merging
    const studentUpdates = {};
    const flattenObject = (obj, prefix = '') => {
      Object.keys(obj).forEach(key => {
        const path = prefix ? prefix + '.' + key : key;
        if (obj[key] !== null && typeof obj[key] === 'object' && !Array.isArray(obj[key])) {
          flattenObject(obj[key], path);
        } else {
          studentUpdates[path] = obj[key];
        }
      });
    };

    if (updateData && typeof updateData === 'object') {
      flattenObject(updateData, 'academicDetails');
    }

    if (Object.keys(studentUpdates).length === 0) {
      const student = await Student.findOne({ userId });
      return student.academicDetails || {};
    }

    const student = await Student.findOneAndUpdate(
      { userId },
      { $set: studentUpdates },
      { new: true, runValidators: true }
    ).populate('userId', 'name email phone avatar isVerified kycStatus');

    if (!student) {
      throw { message: 'Profile not found.', statusCode: 404 };
    }

    return student.academicDetails || {};
  }

  /**
        * Update my profile
       * @param {string} userId - The user ID
       * @param {Object} updateData - Data to update
       * @returns {Promise<Object>} Updated student profile
       */
  async updateMyProfile(userId, updateData) {
    if (!isValidObjectId(userId)) {
      throw { message: 'Invalid user ID.', statusCode: 400 };
    }

    // Ensure student profile document exists
    await this.getStudentProfile(userId);

    // User fields that can be updated
    const userFields = ['name', 'phone'];
    const userUpdates = {};
    userFields.forEach(field => {
      if (updateData[field] !== undefined) {
        userUpdates[field] = updateData[field];
      }
    });

    // Update User model if there are user fields
    if (Object.keys(userUpdates).length > 0) {
      await User.findByIdAndUpdate(userId, { $set: userUpdates }).exec();
    }

    // Build nested updates using dot notation for proper merging
    const studentUpdates = {};

    // Helper to flatten nested objects with dot notation
    const flattenObject = (obj, prefix = '') => {
      Object.keys(obj).forEach(key => {
        const path = prefix ? prefix + '.' + key : key;
        if (obj[key] !== null && typeof obj[key] === 'object' && !Array.isArray(obj[key])) {
          flattenObject(obj[key], path);
        } else {
          studentUpdates[path] = obj[key];
        }
      });
    };

    // Handle address with proper flattening
    if (updateData.address && typeof updateData.address === 'object') {
      flattenObject(updateData.address, 'address');
    }
    // Handle academicDetails with proper flattening
    if (updateData.academicDetails && typeof updateData.academicDetails === 'object') {
      flattenObject(updateData.academicDetails, 'academicDetails');
    }
    // Handle preferences with proper flattening
    if (updateData.preferences && typeof updateData.preferences === 'object') {
      flattenObject(updateData.preferences, 'preferences');
    }
    // Handle simple fields
    if (updateData.dateOfBirth) studentUpdates.dateOfBirth = updateData.dateOfBirth;
    if (updateData.gender) studentUpdates.gender = updateData.gender;

    if (Object.keys(studentUpdates).length === 0) {
      const student = await Student.findOne({ userId }).populate('userId', 'name email phone avatar isVerified kycStatus');
      return student;
    }

    const student = await Student.findOneAndUpdate(
      { userId },
      { $set: studentUpdates },
      { new: true, runValidators: true }
    ).populate('userId', 'name email phone avatar isVerified kycStatus');

    if (!student) {
      throw { message: 'Profile not found.', statusCode: 404 };
    }

    return student;
  }

  /**
   * Update avatar
   * @param {string} userId - The user ID
   * @param {string} fileUrl - URL of the uploaded avatar
   * @returns {Promise<Object>} Updated user object (without sensitive fields)
   */
  async updateAvatar(userId, fileUrl) {
    if (!isValidObjectId(userId)) {
      throw { message: 'Invalid user ID.', statusCode: 400 };
    }

    const user = await User.findByIdAndUpdate(
      userId,
      { avatar: fileUrl },
      { new: true }
    ).select('-password -refreshToken -refreshTokenExpires');

    if (!user) {
      throw { message: 'User not found.', statusCode: 404 };
    }

    return user;
  }

  /**
   * SECTION 2: COLLEGE SEARCH
   * Search colleges with filters
   * @param {Object} queryParams - { search, type, city, state, course, page, limit, sortBy, sortOrder }
   * @returns {Promise<Object>} Paginated college list
   */
  async searchColleges(queryParams = {}) {
    const baseQuery = { isDeleted: false, status: 'approved' };

    if (queryParams.search) {
      baseQuery.name = new RegExp(queryParams.search, 'i');
    }
    if (queryParams.type) baseQuery.type = queryParams.type;
    if (queryParams.city) baseQuery['location.city'] = new RegExp(queryParams.city, 'i');
    if (queryParams.state) baseQuery['location.state'] = new RegExp(queryParams.state, 'i');
    if (queryParams.course) baseQuery['courses.name'] = new RegExp(queryParams.course, 'i');

    const { filter, skip, limit, sort } = applyPaginationAndFilter(baseQuery, queryParams);

    const [colleges, total] = await Promise.all([
      College.find(filter)
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .select('name slug logo description type location city state courses facilities ranking nirfRanking placementPercentage averagePackage'),
      College.countDocuments(filter)
    ]);

    return paginatedResponse(colleges, total, queryParams.page, queryParams.limit);
  }

  /**
   * Get college detail by ID
   * @param {string} collegeId - The college ID
   * @returns {Promise<Object>} College detail
   */
  async getCollegeDetail(collegeId) {
    if (!isValidObjectId(collegeId)) {
      throw { message: 'Invalid college ID.', statusCode: 400 };
    }

    const college = await College.findOne({
      _id: collegeId,
      isDeleted: false,
      status: 'approved'
    })
      .populate('courses')
      .select('-rejectedReason -approvedBy -approvedAt -contractStartDate -contractEndDate -billingCycle');

    if (!college) {
      throw { message: 'College not found.', statusCode: 404 };
    }

    return college;
  }

  /**
   * Compare multiple colleges
   * @param {Array<string>} collegeIds - Array of college IDs
   * @returns {Promise<Array>} College comparison data
   */
  async compareColleges(collegeIds) {
    if (!collegeIds || !Array.isArray(collegeIds) || collegeIds.length === 0) {
      throw { message: 'At least one college ID is required.', statusCode: 400 };
    }

    const validIds = collegeIds.filter(id => isValidObjectId(id));

    const colleges = await College.find({
      _id: { $in: validIds },
      isDeleted: false
    })
      .sort({ name: 1 })
      .select('name logo type location courses facilities ranking nirfRanking placementPercentage averagePackage averagePackage topRecruiters');

    return colleges;
  }

  /**
   * SECTION 4: APPLICATIONS
   * Apply to a college
   * @param {string} userId - The user ID
   * @param {Object} applicationData - { collegeId, course, notes }
   * @returns {Promise<Object>} Created application
   */
  async applyToCollege(userId, applicationData) {
    const session = await mongoose.startSession();
    session.startSession ? session.startSession() : null;
    session.startTransaction();

    try {
      const { collegeId, course, notes } = applicationData;

      if (!isValidObjectId(collegeId)) {
        throw { message: 'Invalid college ID.', statusCode: 400 };
      }
      if (!course) {
        throw { message: 'Course name is required.', statusCode: 400 };
      }

      const student = await Student.findOne({ userId }).session(session);
      if (!student) {
        throw { message: 'Complete your student profile before applying.', statusCode: 400 };
      }

      const college = await College.findOne({ _id: collegeId, isDeleted: false, status: 'approved' }).session(session);
      if (!college) {
        throw { message: 'College not found or not accepting applications.', statusCode: 404 };
      }

      const existing = await Application.findOne({
        studentId: student._id,
        collegeId,
        course,
        isDeleted: false
      }).session(session);
      if (existing) {
        throw { message: 'You have already applied to this college for this course.', statusCode: 409 };
      }

      const application = await Application.create([{
        studentId: student._id,
        collegeId,
        course,
        notes,
        applicationFee: 0,
        status: 'pending',
        referredBy: student.referredBy || null,
        statusHistory: [{ status: 'pending', updatedAt: new Date(), remarks: 'Application submitted' }]
      }], { session });

      const app = application[0];

      await AuditLog.create([{
        userId,
        action: AUDIT_ACTIONS.CREATED,
        type: AUDIT_TYPES.APPLICATIONS,
        metadata: { collegeId, course, applicationId: app._id },
        ipAddress: 'system'
      }], { session });

      await session.commitTransaction();
      session.endSession();

      const populated = await Application.findById(app._id)
        .populate('collegeId', 'name logo location email');

      if (student.assignedCounselorId) {
        await Notification.create({
          userId: student.assignedCounselorId,
          title: 'New Application Submitted',
          message: `Student submitted an application to "${college.name}" for "${course}".`,
          type: 'application',
          isRead: false,
          metadata: { ticketId: app._id, studentId: student._id }
        });
      }

      try {
        const emailService = require('../../shared-services/email.service');
        const userDoc = await User.findById(userId).select('name email');
        await emailService.sendApplicationConfirmation(
          userDoc.email, userDoc.name, college.name, course, app._id.toString()
        );
      } catch (e) { /* non-blocking */ }

      return { application: populated };
    } catch (error) {
      if (session.inTransaction()) await session.abortTransaction();
      session.endSession();
      throw error;
    }
  }
  async getApplicationById(userId, applicationId) {
    if (!isValidObjectId(userId) || !isValidObjectId(applicationId)) {
      throw { message: 'Invalid ID.', statusCode: 400 };
    }

    // Find student first
    const student = await Student.findOne({ userId });
    if (!student) {
      throw { message: 'Student not found.', statusCode: 404 };
    }

    const application = await Application.findOne({
      _id: applicationId,
      studentId: student._id
    }).populate('collegeId', 'name logo description type location courses ranking nirfRanking placementPercentage averagePackage facilities accreditation establishedYear affiliatedUniversity')
      .lean();

    if (!application) {
      throw { message: 'Application not found.', statusCode: 404 };
    }

    return application;
  }

  /**
   * Update application (withdraw or update details)
   * @param {string} userId - The user ID
   * @param {string} applicationId - The application ID
   * @param {Object} updateData - Data to update
   * @returns {Promise<Object>} Updated application
   */
  async updateApplication(userId, applicationId, updateData) {
    if (!isValidObjectId(userId) || !isValidObjectId(applicationId)) {
      throw { message: 'Invalid ID.', statusCode: 400 };
    }

    // Find student first
    const student = await Student.findOne({ userId });
    if (!student) {
      throw { message: 'Student not found.', statusCode: 404 };
    }

    // Find application
    const application = await Application.findOne({
      _id: applicationId,
      studentId: student._id
    });

    if (!application) {
      throw { message: 'Application not found.', statusCode: 404 };
    }

    // Only allow withdrawal or certain updates based on status
    if (updateData.status === 'withdrawn' && ['pending', 'under_review'].includes(application.status)) {
      application.status = 'withdrawn';
    } else {
      // For other updates, only allow if still pending
      if (application.status !== 'pending') {
        throw { message: 'Cannot update application after submission review started.', statusCode: 400 };
      }

      // Allowed fields for update
      const allowedUpdates = ['personalDetails', 'academicDetails', 'documents'];
      const updates = {};
      allowedUpdates.forEach(field => {
        if (updateData[field] !== undefined) {
          updates[field] = updateData[field];
        }
      });

      Object.assign(application, updates);
    }

    await application.save();
    return Application.findById(application._id).populate('collegeId', 'name logo status');
  }

  /**
   * SECTION 4: PAYMENTS
   * Make a payment
   * @param {string} userId - The user ID
   * @param {Object} paymentData - Payment data
   * @returns {Promise<Object>} Payment details
   */
  async makePayment(userId, paymentData) {
    const session = await mongoose.startSession();
    session.startTransaction();

    try {
      // Validate ObjectId
      if (!isValidObjectId(userId)) {
        throw { message: 'Invalid user ID.', statusCode: 400 };
      }

      // Find student
      const student = await Student.findOne({ userId }).session(session);
      if (!student) {
        throw { message: 'Student not found.', statusCode: 404 };
      }

      // Validate amount
      if (!paymentData.amount || paymentData.amount <= 0) {
        throw { message: 'Invalid payment amount.', statusCode: 400 };
      }

      // Create payment record
      const payment = new Payment({
        ...paymentData,
        studentId: student._id,
        userId: student._id, // For reference
        status: 'initiated',
        paymentMethod: paymentData.paymentMethod || 'online'
      });
      await payment.save({ session });

      let razorpayOrder = null;
      try {
        const Razorpay = require('razorpay');
        const razorpay = new Razorpay({
          key_id: process.env.RAZORPAY_KEY_ID,
          key_secret: process.env.RAZORPAY_KEY_SECRET
        });
        razorpayOrder = await razorpay.orders.create({
          amount: paymentData.amount * 100,
          currency: paymentData.currency || 'INR',
          receipt: 'rcpt_direct_' + payment._id + '_' + Date.now(),
          notes: { paymentId: payment._id.toString(), studentId: student._id.toString() }
        });
      } catch (rzpErr) {
        throw { message: 'Payment gateway error: ' + rzpErr.message, statusCode: 500 };
      }

      payment.razorpayOrderId = razorpayOrder.id;
      await payment.save({ session });

      await session.commitTransaction();
      session.endSession();

      return Payment.findById(payment._id).populate('studentId');
    } catch (error) {
      await session.abortTransaction();
      session.endSession();
      throw error;
    }
  }

  /**
   * Get payment details by ID
   * @param {string} userId - The user ID
   * @param {string} paymentId - The payment ID
   * @returns {Promise<Object>} Payment details
   */
  async getPaymentById(userId, paymentId) {
    if (!isValidObjectId(userId) || !isValidObjectId(paymentId)) {
      throw { message: 'Invalid ID.', statusCode: 400 };
    }

    // Find student first
    const student = await Student.findOne({ userId });
    if (!student) {
      throw { message: 'Student not found.', statusCode: 404 };
    }

    const payment = await Payment.findOne({
      _id: paymentId,
      studentId: student._id
    }).lean();

    if (!payment) {
      throw { message: 'Payment not found.', statusCode: 404 };
    }

    return payment;
  }

  /**
   * SECTION 8: KYC
   * Get my KYC status
   * @param {string} userId - The user ID
   * @returns {Promise<Object>} KYC record or { status: 'not_submitted' }
   */
  async getMyKYC(userId) {
    const kyc = await KYC.findOne({ userId });
    if (!kyc) {
      return { status: 'not_submitted', documents: [] };
    }
    return kyc;
  }

  /**
   * Submit KYC documents
   * @param {string} userId - The user ID
   * @param {Array} documents - [{ type, documentNumber, documentUrl, backUrl }]
   * @returns {Promise<Object>} KYC record
   */
  async submitKYC(userId, documents) {
    if (!documents || documents.length === 0) {
      throw { message: 'At least one document is required.', statusCode: 400 };
    }

    const existing = await KYC.findOne({ userId });
    if (existing && existing.status === 'approved') {
      throw { message: 'KYC is already approved.', statusCode: 422 };
    }

    const kycData = {
      userId,
      documents: documents.map(d => ({
        type: d.type,
        documentNumber: d.documentNumber || '',
        documentUrl: d.documentUrl,
        backUrl: d.backUrl || null,
        status: 'pending'
      })),
      status: 'pending',
      submittedAt: new Date()
    };

    let kyc;
    if (existing) {
      kyc = await KYC.findOneAndUpdate({ userId }, kycData, { new: true });
    } else {
      kyc = await KYC.create(kycData);
    }

    await User.findByIdAndUpdate(userId, { kycStatus: 'pending' });

    try {
      const admins = await User.find({ role: 'super_admin', isActive: true }).select('_id').limit(3);
      await Notification.insertMany(admins.map(a => ({
        userId: a._id,
        title: 'New KYC Submission',
        message: 'A student has submitted KYC documents for review.',
        type: 'kyc',
        metadata: { studentId: userId }
      })));
    } catch (e) { /* non-blocking */ }

    const studentProfileForKYC = await Student.findOne({ userId }).select('userId assignedCounselorId');
    const studentUserForKYC = await User.findById(studentProfileForKYC?.userId).select('name');
    if (studentProfileForKYC?.assignedCounselorId) {
      await Notification.create({
        userId: studentProfileForKYC.assignedCounselorId,
        title: 'KYC Submitted',
        message: `Student ${studentUserForKYC?.name || ''} has submitted KYC documents for review.`,
        type: 'kyc',
        isRead: false,
        metadata: { studentId: userId }
      });
    }

    return { kyc, message: 'KYC submitted successfully. Under review.' };
  }

  /**
   * SECTION 5: DOCUMENT UPLOAD
   * Upload document to an application
   * @param {string} userId - The user ID
   * @param {string} applicationId - The application ID
   * @param {Object} docData - { type, name, fileUrl, fileSize, mimeType }
   * @returns {Promise<Object>} Document record
   */
  async uploadDocument(userId, applicationId, docData) {
    const { type, name, fileUrl, fileSize, mimeType } = docData;

    if (applicationId && !isValidObjectId(applicationId)) {
      throw { message: 'Invalid application ID.', statusCode: 400 };
    }

    const student = await Student.findOne({ userId });
    if (!student) {
      throw { message: 'Profile not found.', statusCode: 404 };
    }

    let application = null;
    if (applicationId) {
      application = await Application.findOne({
        _id: applicationId,
        studentId: student._id,
        isDeleted: false
      });
      if (!application) {
        throw { message: 'Application not found.', statusCode: 404 };
      }
    }

    const doc = await Document.create({
      studentId: userId,
      applicationId: applicationId || null,
      type,
      name,
      fileUrl,
      fileSize,
      mimeType,
      status: 'pending'
    });

    if (application) {
      application.documents.push({
        type,
        url: fileUrl,
        status: 'pending',
        uploadedAt: new Date()
      });
      await application.save();
    }

    return doc;
  }

  /**
   * Get my documents with pagination and filtering
   * @param {string} userId - The user ID
   * @param {Object} queryParams - Query parameters (status, type, applicationId, page, limit, sortBy, sortOrder)
   * @returns {Promise<Object>} Paginated list of documents
   */
  async getMyDocuments(userId, queryParams = {}) {
    const baseQuery = { studentId: userId, isDeleted: false };

    if (queryParams.status) baseQuery.status = queryParams.status;
    if (queryParams.type) baseQuery.type = queryParams.type;
    if (queryParams.applicationId) baseQuery.applicationId = queryParams.applicationId;

    const { filter, skip, limit, sort } = applyPaginationAndFilter(baseQuery, queryParams);

    const [docs, total] = await Promise.all([
      Document.find(filter).sort(sort).skip(skip).limit(limit),
      Document.countDocuments(filter)
    ]);

    return paginatedResponse(docs, total, queryParams.page, queryParams.limit);
  }

  /**
   * SECTION 6: TICKETS & SUPPORT
   * Create a support ticket
   * @param {string} userId - The user ID
   * @param {Object} ticketData - Ticket data
   * @returns {Promise<Object>} Created ticket
   */
  async createTicket(userId, ticketData) {
    if (!isValidObjectId(userId)) {
      throw { message: 'Invalid user ID.', statusCode: 400 };
    }

    // Find student
    const student = await Student.findOne({ userId });
    if (!student) {
      throw { message: 'Student not found.', statusCode: 404 };
    }

    const ticket = new Ticket({
      ...ticketData,
      studentId: student._id,
      userId: student._id, // For reference
      status: 'open'
    });
    await ticket.save();

    const ticketUser = await User.findById(userId).select('name');
    if (student.assignedCounselorId) {
      await Notification.create({
        userId: student.assignedCounselorId,
        title: 'New Support Ticket',
        message: `Student "${ticketUser?.name || 'A student'}" created a support ticket: "${ticketData.subject}".`,
        type: 'system',
        isRead: false,
        metadata: { ticketId: ticket._id, studentId: student._id }
      });
    }

    return Ticket.findById(ticket._id).populate('studentId');
  }

  /**
   * Update ticket (add message, close, etc.)
   * @param {string} userId - The user ID
   * @param {string} ticketId - The ticket ID
   * @param {Object} updateData - Data to update
   * @returns {Promise<Object>} Updated ticket
   */
  async updateTicket(userId, ticketId, updateData) {
    if (!isValidObjectId(userId) || !isValidObjectId(ticketId)) {
      throw { message: 'Invalid ID.', statusCode: 400 };
    }

    // Find student first
    const student = await Student.findOne({ userId });
    if (!student) {
      throw { message: 'Student not found.', statusCode: 404 };
    }

    // Find ticket
    const ticket = await Ticket.findOne({
      _id: ticketId,
      studentId: student._id
    });

    if (!ticket) {
      throw { message: 'Ticket not found.', statusCode: 404 };
    }

    // Allowed updates
    const allowedUpdates = ['status', 'priority', 'messages'];
    const updates = {};
    allowedUpdates.forEach(field => {
      if (updateData[field] !== undefined) {
        updates[field] = updateData[field];
      }
    });

    // If adding messages
    if (updateData.messages && Array.isArray(updateData.messages)) {
      ticket.messages.push(...updateData.messages);
      updates.messages = ticket.messages;
    }

    Object.assign(ticket, updates);
    await ticket.save();
    return Ticket.findById(ticket._id).populate('studentId');
  }

  /**
   * Mark notification as read
   * @param {string} userId - The user ID
   * @param {string} notificationId - The notification ID
   * @returns {Promise<Object>} Updated notification
   */
  async markNotificationAsRead(userId, notificationId) {
    if (!isValidObjectId(userId) || !isValidObjectId(notificationId)) {
      throw { message: 'Invalid ID.', statusCode: 400 };
    }

    // Find student first
    const student = await Student.findOne({ userId });
    if (!student) {
      throw { message: 'Student not found.', statusCode: 404 };
    }

    const notification = await Notification.findOneAndUpdate(
      {
        _id: notificationId,
        userId: student._id
      },
      { $set: { read: true, readAt: new Date() } },
      { new: true }
    ).lean();

    if (!notification) {
      throw { message: 'Notification not found.', statusCode: 404 };
    }

    return notification;
  }

  /**
   * Mark all notifications as read
   * @param {string} userId - The user ID
   * @returns {Promise<Object>} Update result
   */
  async markAllNotificationsAsRead(userId) {
    if (!isValidObjectId(userId)) {
      throw { message: 'Invalid user ID.', statusCode: 400 };
    }

    // Find student first
    const student = await Student.findOne({ userId });
    if (!student) {
      throw { message: 'Student not found.', statusCode: 404 };
    }

    const result = await Notification.updateMany(
      { userId: student._id, read: false },
      { $set: { read: true, readAt: new Date() } }
    );

    return result;
  }

  /**
   * Get unread notifications count
   * @param {string} userId - The user ID
   * @returns {Promise<number>} Count of unread notifications
   */
  async getUnreadNotificationsCount(userId) {
    if (!isValidObjectId(userId)) {
      throw { message: 'Invalid user ID.', statusCode: 400 };
    }

    // Find student first
    const student = await Student.findOne({ userId });
    if (!student) {
      throw { message: 'Student not found.', statusCode: 404 };
    }

    const count = await Notification.countDocuments({
      userId: student._id,
      read: false
    });

    return count;
  }

  /**
   * SECTION 8: RECOMMENDATIONS
   * Get recommendation history
   * @param {string} userId - The user ID
   * @param {Object} filters - Filter criteria
   * @param {Object} pagination - Pagination options
   * @returns {Promise<Object>} Paginated list of recommendations
   */
  async getRecommendationHistory(userId, filters = {}, pagination = {}) {
    if (!isValidObjectId(userId)) {
      throw { message: 'Invalid user ID.', statusCode: 400 };
    }

    const student = await Student.findOne({ userId });
    if (!student) {
      throw { message: 'Student not found.', statusCode: 404 };
    }

    filters.studentId = student._id;

    let RecommendationHistory;
    try {
      RecommendationHistory = require('../../database/models/RecommendationHistory');
    } catch (e) {
      return paginatedResponse([], 0, 1, 10);
    }

    const { filter, skip, limit, sort } = applyPaginationAndFilter(filters, pagination);

    let recommendations = [];
    let total = 0;
    try {
      const [recs, tot] = await Promise.all([
        RecommendationHistory.find(filter)
          .populate('collegeId', 'name logo type location')
          .sort(sort)
          .skip(skip)
          .limit(limit),
        RecommendationHistory.countDocuments(filter)
      ]);
      recommendations = recs;
      total = tot;
    } catch (e) {
      console.error('RecommendationHistory query error:', e.message);
    }

    return paginatedResponse(recommendations, total, pagination.page, pagination.limit);
  }

  /**
   * Get AI-powered college recommendations
   * @param {string} userId - The user ID
   * @returns {Promise<Object>} Recommendations with weights and stats
   */
  async getAIRecommendations(userId) {
    // Get student profile
    let student;
    try {
      student = await this.getStudentProfile(userId);
    } catch (err) {
      // Fallback: preview recommendations using the first student in the system (for admins)
      student = await Student.findOne({ isDeleted: false });
      if (!student) {
        throw { message: 'Student profile not found, and no student records exist in the database.', statusCode: 404 };
      }
    }

    // Get recommendation weights from settings (with fallback defaults)
    let weights = { academics: 40, entrance: 30, location: 15, budget: 15 };
    try {
      const RecommendationSettings = require('../../database/models/RecommendationSettings');
      const settings = await RecommendationSettings.findOne().sort({ createdAt: -1 });
      if (settings) {
        weights = {
          academics: settings.academics || 40,
          entrance: settings.entrance || 30,
          location: settings.location || 15,
          budget: settings.budget || 15
        };
      }
    } catch (e) {
      // Use default weights if settings not found or error
      // console.warn('Could not load recommendation settings, using defaults:', e.message);
    }

    // Get all approved colleges
    const allColleges = await College.find({
      status: 'approved',
      isDeleted: false
    }).select('name logo location type courses ranking placementPercentage averagePackage facilities slug');

    const prefs = student.preferences || {};
    const academics = student.academicDetails || {};

    // Score each college
    const scored = allColleges.map(college => {
      let score = 0;

      // 1. Academics score (academics weight) — based on twelfth marks vs course eligibility
      const twelfthPct = academics.twelfth?.percentage || 0;
      if (twelfthPct >= 90) {
        score += weights.academics;
      } else if (twelfthPct >= 75) {
        score += weights.academics * 0.8;
      } else if (twelfthPct >= 60) {
        score += weights.academics * 0.6;
      } else {
        score += weights.academics * 0.4;
      }

      // 2. Course match score (entrance weight) — does college offer preferred course?
      const courseInterests = prefs.courseInterest || [];
      const collegeCoursesStr = (college.courses || []).map(c => c.name.toLowerCase()).join(' ');
      const courseMatch = courseInterests.some(ci =>
        collegeCoursesStr.includes(ci.toLowerCase())
      );
      if (courseMatch) {
        score += weights.entrance;
      } else {
        score += weights.entrance * 0.2;
      }

      // 3. Location score (location weight) — preferred locations match
      const prefLocations = (prefs.preferredLocations || []).map(l => l.toLowerCase());
      const collegeCity = (college.location?.city || '').toLowerCase();
      const collegeState = (college.location?.state || '').toLowerCase();
      const locationMatch = prefLocations.some(loc =>
        collegeCity.includes(loc) || collegeState.includes(loc)
      );
      if (locationMatch) {
        score += weights.location;
      } else if (prefLocations.length === 0) {
        // If no preferred locations specified, give partial score
        score += weights.location * 0.5;
      }

      // 4. Budget score (budget weight) — fees within student budget
      const budget = prefs.budget || {};
      const collegeFees = (college.courses || []).map(c => c.fees || 0).filter(f => f > 0);
      const minFee = collegeFees.length ? Math.min(...collegeFees) : 0;
      if (budget.max && minFee <= budget.max) {
        score += weights.budget;
      } else if (!budget.max) {
        // If no budget max specified, give partial score
        score += weights.budget * 0.5;
      }

      return {
        college: {
          _id: college._id,
          name: college.name,
          logo: college.logo,
          location: college.location,
          type: college.type,
          ranking: college.ranking,
          placementPercentage: college.placementPercentage,
          averagePackage: college.averagePackage,
          courses: college.courses,
          slug: college.slug,
        },
        matchScore: Math.round(score),
        matchPercentage: Math.round(score), // Keeping both for compatibility
        reasons: [
          courseMatch ? 'Offers your preferred courses' : null,
          locationMatch ? 'Located in your preferred area' : null,
          twelfthPct >= 75 ? 'Your academic profile is strong' : null,
        ].filter(Boolean)
      };
    });

    // Sort by score descending, return top 10
    const recommendations = scored
      .sort((a, b) => b.matchScore - a.matchScore)
      .slice(0, 10);

    // Note: RecommendationHistory model doesn't exist, skipping save
    // In a real implementation, you would create this model and uncomment the following:
    /*
    try {
      await RecommendationHistory.create({
        studentId: student._id,
        recommendedColleges: recommendations.map(r => ({
          collegeName: r.college.name,
          course: (r.college.courses || [])[0]?.name || '',
          location: r.college.location?.city,
          fees: (r.college.courses || [])[0]?.fees || 0,
          matchScore: r.matchScore,
        })),
        status: 'pending'
      });
    } catch (e) {
      // Non-blocking - don't fail the recommendation if history save fails
      // console.warn('Could not save recommendation history:', e.message);
    }
    */

    return {
      recommendations,
      weights,
      totalCollegesAnalyzed: allColleges.length
    };
  }

  /**
   * Get my applications with pagination and filtering
   * @param {string} userId - The user ID
   * @param {Object} queryParams - Query parameters (status, collegeId, page, limit, sortBy, sortOrder)
   * @returns {Promise<Object>} Paginated list of applications
   */
  async getMyApplications(userId, queryParams = {}) {
    const student = await Student.findOne({ userId });
    if (!student) {
      return paginatedResponse([], 0, 1, 10);
    }

    const baseQuery = { studentId: student._id, isDeleted: false };

    if (queryParams.status) baseQuery.status = queryParams.status;
    if (queryParams.collegeId) baseQuery.collegeId = queryParams.collegeId;

    const { filter, skip, limit, sort } = applyPaginationAndFilter(baseQuery, queryParams);

    const [applications, total] = await Promise.all([
      Application.find(filter)
        .populate('collegeId', 'name logo location email phone website')
        .sort(sort)
        .skip(skip)
        .limit(limit),
      Application.countDocuments(filter)
    ]);

    return paginatedResponse(applications, total, queryParams.page, queryParams.limit);
  }

  /**
   * Get my application by ID
   * @param {string} userId - The user ID
   * @param {string} applicationId - The application ID
   * @returns {Promise<Object>} Application details
   */
  async getMyApplicationById(userId, applicationId) {
    if (!isValidObjectId(applicationId)) {
      throw { message: 'Invalid application ID.', statusCode: 400 };
    }

    const student = await Student.findOne({ userId });
    if (!student) {
      throw { message: 'Profile not found.', statusCode: 404 };
    }

    const application = await Application.findOne({
      _id: applicationId,
      studentId: student._id,
      isDeleted: false
    })
      .populate('collegeId', 'name logo location email phone website')
      .populate('assignedCounselor', 'name email phone')
      .populate('statusHistory.updatedBy', 'name');

    if (!application) {
      throw { message: 'Application not found.', statusCode: 404 };
    }

    return application;
  }

  /**
   * Withdraw an application
   * @param {string} userId - The user ID
   * @param {string} applicationId - The application ID
   * @returns {Promise<Object>} Withdraw result
   */
  async withdrawApplication(userId, applicationId) {
    if (!isValidObjectId(applicationId)) {
      throw { message: 'Invalid application ID.', statusCode: 400 };
    }

    const student = await Student.findOne({ userId });
    if (!student) {
      throw { message: 'Profile not found.', statusCode: 404 };
    }

    const application = await Application.findOne({
      _id: applicationId,
      studentId: student._id,
      isDeleted: false
    });

    if (!application) {
      throw { message: 'Application not found.', statusCode: 404 };
    }

    if (!['pending', 'reviewed'].includes(application.status)) {
      throw { message: 'Cannot withdraw application with status: ' + application.status, statusCode: 422 };
    }

    application.status = 'withdrawn';
    application.statusHistory.push({
      status: 'withdrawn',
      updatedAt: new Date(),
      remarks: 'Withdrawn by student'
    });

    await application.save();

    return { message: 'Application withdrawn successfully.', application };
  }

  /**
   * SECTION 6: PAYMENTS
   * Create a Razorpay payment order for an application
   * @param {string} userId - The user ID
   * @param {Object} paymentData - { applicationId, amount, currency }
   * @returns {Promise<Object>} Razorpay order details + prefill
   */
  async createPaymentOrder(userId, paymentData) {
    const { applicationId, amount, currency = 'INR' } = paymentData;

    if (!amount || amount <= 0) {
      throw { message: 'Invalid amount.', statusCode: 400 };
    }
    if (!isValidObjectId(applicationId)) {
      throw { message: 'Invalid application ID.', statusCode: 400 };
    }

    const student = await Student.findOne({ userId });
    if (!student) {
      throw { message: 'Profile not found.', statusCode: 404 };
    }

    const application = await Application.findOne({
      _id: applicationId,
      studentId: student._id,
      isDeleted: false
    });
    if (!application) {
      throw { message: 'Application not found.', statusCode: 404 };
    }

    let razorpayOrder = null;
    try {
      const Razorpay = require('razorpay');
      const razorpay = new Razorpay({
        key_id: process.env.RAZORPAY_KEY_ID,
        key_secret: process.env.RAZORPAY_KEY_SECRET
      });
      razorpayOrder = await razorpay.orders.create({
        amount: amount * 100,
        currency,
        receipt: 'rcpt_' + applicationId + '_' + Date.now(),
        notes: { applicationId: applicationId.toString(), studentId: student._id.toString() }
      });
    } catch (rzpErr) {
      throw { message: 'Payment gateway error: ' + rzpErr.message, statusCode: 500 };
    }

    const payment = await Payment.create({
      userId,
      applicationId,
      amount,
      currency,
      status: 'pending',
      razorpayOrderId: razorpayOrder.id,
      paymentType: 'application_fee',
      gateway: 'razorpay'
    });

    const profile = await User.findById(userId).select('name email phone');

    return {
      orderId: razorpayOrder.id,
      amount: razorpayOrder.amount,
      currency: razorpayOrder.currency,
      key: process.env.RAZORPAY_KEY_ID,
      paymentId: payment._id,
      prefill: {
        name: profile.name,
        email: profile.email,
        contact: profile.phone || ''
      }
    };
  }

  /**
   * Verify Razorpay payment signature and update records
   * @param {string} userId - The user ID
   * @param {Object} verifyData - { razorpayOrderId, razorpayPaymentId, razorpaySignature, paymentId }
   * @returns {Promise<Object>} Verified payment record
   */
  async verifyPayment(userId, verifyData) {
    const { razorpayOrderId, razorpayPaymentId, razorpaySignature, paymentId } = verifyData;

    const crypto = require('crypto');
    const body = razorpayOrderId + '|' + razorpayPaymentId;
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(body)
      .digest('hex');

    if (expectedSignature !== razorpaySignature) {
      if (paymentId && isValidObjectId(paymentId)) {
        await Payment.findByIdAndUpdate(paymentId, { status: 'failed' });
      }
      throw { message: 'Payment verification failed. Invalid signature.', statusCode: 400 };
    }

    const payment = await Payment.findOneAndUpdate(
      { _id: paymentId, userId },
      { status: 'success', razorpayPaymentId, razorpaySignature, paymentId: razorpayPaymentId },
      { new: true }
    ).populate('applicationId');

    if (!payment) {
      throw { message: 'Payment record not found.', statusCode: 404 };
    }

    if (payment.applicationId) {
      await Application.findByIdAndUpdate(payment.applicationId._id, { paymentStatus: 'paid' });
    }

    if (payment.metadata && payment.metadata.draftId) {
      await ApplicationDraft.findByIdAndUpdate(payment.metadata.draftId, {
        paymentStatus: 'paid',
        paymentId: payment._id
      });
    }

    try {
      const emailService = require('../../shared-services/email.service');
      const user = await User.findById(userId).select('name email');
      await emailService.sendEmail(
        user.email,
        'Payment Confirmed — CollegeLauncher',
        '<p>Dear ' + user.name + ', your payment of Rs.' + payment.amount + ' has been confirmed.</p>'
      );
    } catch (e) { /* non-blocking */ }

    try {
      await financeService.createCommissionsForPayment(payment._id);
    } catch (e) { /* non-blocking */ }

    return { payment, verified: true, message: 'Payment verified successfully.' };
  }

  /**
   * Get my payments with pagination and filtering
   * @param {string} userId - The user ID
   * @param {Object} queryParams - Query parameters (status, page, limit, sortBy, sortOrder)
   * @returns {Promise<Object>} Paginated list of payments
   */
  async getMyPayments(userId, queryParams = {}) {
    const baseQuery = { userId, isDeleted: false };

    if (queryParams.status) baseQuery.status = queryParams.status;

    const { filter, skip, limit, sort } = applyPaginationAndFilter(baseQuery, queryParams);

    const [payments, total] = await Promise.all([
      Payment.find(filter)
        .populate({ path: 'applicationId', populate: { path: 'collegeId', select: 'name logo' } })
        .sort(sort)
        .skip(skip)
        .limit(limit),
      Payment.countDocuments(filter)
    ]);

    return paginatedResponse(payments, total, queryParams.page, queryParams.limit);
  }

  /**
   * SECTION 7: COUNSELING
   * Get available counselors for booking
   * @param {Object} queryParams - { region, specialization, page, limit, sortBy, sortOrder }
   * @returns {Promise<Object>} Paginated list of counselors
   */
  async getAvailableCounselors(queryParams = {}) {
    const baseQuery = { role: ROLES.COUNSELOR, isActive: true, isDeleted: false };

    if (queryParams.region) baseQuery.region = new RegExp(queryParams.region, 'i');
    if (queryParams.specialization) baseQuery.specialization = new RegExp(queryParams.specialization, 'i');

    const { filter, skip, limit, sort } = applyPaginationAndFilter(baseQuery, queryParams);

    const [counselors, total] = await Promise.all([
      User.find(filter)
        .select('name email avatar region specialization experience bio')
        .sort(sort)
        .skip(skip)
        .limit(limit),
      User.countDocuments(filter)
    ]);

    return paginatedResponse(counselors, total, queryParams.page, queryParams.limit);
  }

  /**
   * Book a counseling session
   * @param {string} userId - The student user ID
   * @param {Object} bookingData - { counselorId, preferredDate, preferredTime, type, notes }
   * @returns {Promise<Object>} Booking ticket + message
   */
  async bookCounseling(userId, bookingData) {
    const { counselorId, preferredDate, preferredTime, type = 'video', notes } = bookingData;

    if (!isValidObjectId(counselorId)) {
      throw { message: 'Invalid counselor ID.', statusCode: 400 };
    }
    if (!preferredDate) {
      throw { message: 'Preferred date is required.', statusCode: 400 };
    }
    if (!preferredTime) {
      throw { message: 'Preferred time is required.', statusCode: 400 };
    }

    const counselor = await User.findOne({
      _id: counselorId,
      role: ROLES.COUNSELOR,
      isActive: true,
      isDeleted: false
    });
    if (!counselor) {
      throw { message: 'Counselor not found.', statusCode: 404 };
    }

    const student = await Student.findOne({ userId });
    const user = await User.findById(userId).select('name email phone');

    const booking = await Ticket.create({
      subject: 'Counseling Session Request — ' + type,
      description:
        'Student: ' + user.name +
        '\nDate: ' + preferredDate +
        '\nTime: ' + preferredTime +
        '\nType: ' + type +
        '\nNotes: ' + (notes || 'None'),
      category: 'counseling',
      priority: 'medium',
      status: 'open',
      createdBy: userId,
      assignedTo: counselorId,
      assignedAt: new Date()
    });

    try {
      await Notification.create({
        userId: counselorId,
        title: 'New Counseling Booking',
        message: user.name + ' has requested a ' + type + ' session on ' + preferredDate + ' at ' + preferredTime,
        type: 'system',
        metadata: { bookingId: booking._id, studentId: userId }
      });
    } catch (e) { /* non-blocking */ }

    return { booking, message: 'Counseling session request submitted. Counselor will confirm shortly.' };
  }

  /**
   * Reply to a ticket
   * @param {string} userId - The user ID
   * @param {string} ticketId - The ticket ID
   * @param {string} message - Reply message
   * @returns {Promise<Object>} Updated ticket
   */
  async replyToTicket(userId, ticketId, message) {
    if (!isValidObjectId(ticketId)) {
      throw { message: 'Invalid ticket ID.', statusCode: 400 };
    }

    const ticket = await Ticket.findOne({
      _id: ticketId,
      createdBy: userId
    });

    if (!ticket) {
      throw { message: 'Ticket not found.', statusCode: 404 };
    }

    ticket.replies.push({
      message,
      repliedBy: userId,
      internal: false,
      createdAt: new Date()
    });

    await ticket.save();
    return Ticket.findById(ticket._id)
      .populate('assignedTo', 'name email')
      .populate('replies.repliedBy', 'name role');
  }

  /**
   * Get my tickets with pagination and filtering
   * @param {string} userId - The user ID
   * @param {Object} queryParams - { status, priority, page, limit, sortBy, sortOrder }
   * @returns {Promise<Object>} Paginated list of tickets
   */
  async getMyTickets(userId, queryParams = {}) {
    const baseQuery = { createdBy: userId };

    if (queryParams.status) baseQuery.status = queryParams.status;
    if (queryParams.priority) baseQuery.priority = queryParams.priority;

    const { filter, skip, limit, sort } = applyPaginationAndFilter(baseQuery, queryParams);

    const [tickets, total] = await Promise.all([
      Ticket.find(filter)
        .populate('assignedTo', 'name email')
        .sort(sort)
        .skip(skip)
        .limit(limit),
      Ticket.countDocuments(filter)
    ]);

    return paginatedResponse(tickets, total, queryParams.page, queryParams.limit);
  }

  /**
   * Get my ticket by ID
   * @param {string} userId - The user ID
   * @param {string} ticketId - The ticket ID
   * @returns {Promise<Object>} Ticket details
   */
  async getMyTicketById(userId, ticketId) {
    if (!isValidObjectId(ticketId)) {
      throw { message: 'Invalid ticket ID.', statusCode: 400 };
    }

    const ticket = await Ticket.findOne({
      _id: ticketId,
      createdBy: userId
    })
      .populate('assignedTo', 'name email')
      .populate('replies.repliedBy', 'name role');

    if (!ticket) {
      throw { message: 'Ticket not found.', statusCode: 404 };
    }

    return ticket;
  }

  /**
   * SECTION 10: NOTIFICATIONS
   * Get my notifications with pagination, filtering, and unread count
   * @param {string} userId - The user ID
   * @param {Object} queryParams - { status, type, page, limit, sortBy, sortOrder }
   * @returns {Promise<Object>} Paginated list + unreadCount
   */
  async getMyNotifications(userId, queryParams = {}) {
    const baseQuery = { userId, isDeleted: { $ne: true } };

    if (queryParams.status === 'read') baseQuery.isRead = true;
    if (queryParams.status === 'unread') baseQuery.isRead = false;
    if (queryParams.type) baseQuery.type = queryParams.type;

    const { filter, skip, limit, sort } = applyPaginationAndFilter(baseQuery, queryParams);
    const finalSort = !queryParams.sortBy ? { createdAt: -1 } : sort;

    const [notifications, total] = await Promise.all([
      Notification.find(filter).sort(finalSort).skip(skip).limit(limit),
      Notification.countDocuments(filter)
    ]);

    const unreadCount = await Notification.countDocuments({
      userId,
      isRead: false,
      isDeleted: { $ne: true }
    });

    const result = paginatedResponse(notifications, total, queryParams.page, queryParams.limit);
    result.unreadCount = unreadCount;
    return result;
  }

  /**
   * Mark a single notification as read
   * @param {string} userId - The user ID
   * @param {string} notificationId - The notification ID
   * @returns {Promise<Object>} Updated notification
   */
  async markNotificationRead(userId, notificationId) {
    if (!isValidObjectId(notificationId)) {
      throw { message: 'Invalid notification ID.', statusCode: 400 };
    }

    const notification = await Notification.findOneAndUpdate(
      { _id: notificationId, userId, isDeleted: { $ne: true } },
      { isRead: true, readAt: new Date() },
      { new: true }
    );

    if (!notification) {
      throw { message: 'Notification not found.', statusCode: 404 };
    }

    return notification;
  }

  /**
   * Mark all notifications as read
   * @param {string} userId - The user ID
   * @returns {Promise<Object>} Result
   */
  async markAllNotificationsRead(userId) {
    await Notification.updateMany(
      { userId, isRead: false, isDeleted: { $ne: true } },
      { isRead: true, readAt: new Date() }
    );

    return { message: 'All notifications marked as read.' };
  }

  /**
   * SECTION 11: DASHBOARD
   * Get my dashboard with stats, KYC status, counselor info, and recent applications
   * @param {string} userId - The user ID
   * @returns {Promise<Object>} Dashboard data
   */
  async getMyDashboard(userId) {
    const student = await Student.findOne({ userId })
      .populate('userId', 'name email phone avatar isVerified kycStatus')
      .populate('assignedCounselorId', 'name email phone avatar bio specialization');

    if (!student) {
      throw { message: 'Profile not found.', statusCode: 404 };
    }

    const studentId = student._id;

    const [
      totalApplications,
      pendingApplications,
      approvedApplications,
      rejectedApplications,
      totalPayments,
      successPayments,
      unreadNotifications,
      kycStatus,
      openTickets
    ] = await Promise.all([
      Application.countDocuments({ studentId, isDeleted: false }),
      Application.countDocuments({ studentId, status: 'pending', isDeleted: false }),
      Application.countDocuments({
        studentId,
        status: { $in: ['approved', 'admitted', 'enrolled'] },
        isDeleted: false
      }),
      Application.countDocuments({ studentId, status: 'rejected', isDeleted: false }),
      Payment.countDocuments({ userId, isDeleted: false }),
      Payment.countDocuments({ userId, status: 'success', isDeleted: false }),
      Notification.countDocuments({ userId, isRead: false, isDeleted: false }),
      KYC.findOne({ userId }).select('status'),
      Ticket.countDocuments({
        createdBy: userId,
        status: { $in: ['open', 'in_progress'] }
      })
    ]);

    // Recent applications (last 5)
    const recentApplications = await Application.find({ studentId, isDeleted: false })
      .populate('collegeId', 'name logo location')
      .sort({ createdAt: -1 })
      .limit(5)
      .select('course status createdAt collegeId paymentStatus');

    return {
      student: {
        profile: student,
        completionScore: calculateProfileCompletion(student)
      },
      stats: {
        applications: {
          total: totalApplications,
          pending: pendingApplications,
          approved: approvedApplications,
          rejected: rejectedApplications
        },
        payments: { total: totalPayments, successful: successPayments },
        notifications: { unread: unreadNotifications },
        tickets: { open: openTickets }
      },
      kycStatus: kycStatus?.status || 'not_submitted',
      counselor: student.assignedCounselorId || null,
      recentApplications
    };
  }

  /**
   * Get payments for a student
   */
  async getMyPayments(userId, queryParams = {}) {
    const Payment = require('../../database/models/Payment');
    const page = Math.max(1, parseInt(queryParams.page) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(queryParams.limit) || 20));
    const skip = (page - 1) * limit;

    const filter = { userId, isDeleted: false };
    if (queryParams.status) filter.status = queryParams.status;

    const [payments, total] = await Promise.all([
      Payment.find(filter)
        .populate('applicationId', 'course collegeId')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Payment.countDocuments(filter)
    ]);

    return {
      payments,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
      }
    };
  }

  /**
   * Create payment order for single application or draft fallback
   */
  async createPaymentOrder(userId, body) {
    const draftService = require('./draft.service');
    if (body.draftId) {
      return draftService.createDraftPaymentOrder(userId, body.draftId);
    }

    const { applicationId } = body;
    if (!applicationId) {
      throw { message: 'applicationId is required.', statusCode: 400 };
    }

    const Student = require('../../database/models/Student');
    const Application = require('../../database/models/Application');
    const student = await Student.findOne({ userId });
    if (!student) {
      throw { message: 'Student profile not found.', statusCode: 404 };
    }

    const application = await Application.findOne({
      _id: applicationId,
      studentId: student._id,
      isDeleted: false
    });
    if (!application) {
      throw { message: 'Application not found.', statusCode: 404 };
    }

    if (application.paymentStatus === 'paid') {
      throw { message: 'Application fee has already been paid.', statusCode: 400 };
    }

    throw {
      message: 'Single-application payment is deprecated. Please use the draft payment flow (/api/student/applications/draft/:id/payment-order).',
      statusCode: 410
    };
  }

  /**
   * Verify single application payment or draft fallback
   */
  async verifyPayment(userId, body) {
    const draftService = require('./draft.service');
    if (body.draftId) {
      return draftService.verifyDraftPayment(userId, body.draftId, body);
    }

    const { razorpayOrderId, razorpayPaymentId, razorpaySignature, paymentId } = body;
    if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature || !paymentId) {
      throw { message: 'Missing payment verification parameters.', statusCode: 400 };
    }

    const paymentService = require('../../shared-services/payment.service');
    const Payment = require('../../database/models/Payment');
    const Application = require('../../database/models/Application');
    const logger = require('../../config/logger');

    // a) Load Payment with { _id: paymentId, userId } first; 404 if not found
    const payment = await Payment.findOne({ _id: paymentId, userId });
    if (!payment) {
      throw { message: 'Payment record not found.', statusCode: 404 };
    }

    // b) Reject (400) if payment.razorpayOrderId !== razorpayOrderId
    if (payment.razorpayOrderId !== razorpayOrderId) {
      throw { message: 'Order mismatch: Payment signature does not belong to this order.', statusCode: 400 };
    }

    // c) FIX 3: Verify signature BEFORE the " already success idempotency check
 const isValid = await paymentService.verifyPaymentSignature(razorpayOrderId, razorpayPaymentId, razorpaySignature);
 if (!isValid) {
 // FIX 2: Invalid signature: throw 400 only. Do NOT change payment.status.
 throw { message: 'Invalid payment signature.', statusCode: 400 };
 }

 // f) Idempotent: if already success and signature verified, return success without side effects
 if (payment.status === 'success') {
 return { verified: true, message: 'Payment already verified.', payment };
 }

 // d) Fetch the order from Razorpay (fail-closed as in Fix 2) and confirm status paid, amount === payment.amount * 100 (paise), currency matches
 const expectedPaise = Math.round(payment.amount * 100);
 let rzpOrder;
 try {
 rzpOrder = await paymentService.fetchOrder(razorpayOrderId);
 } catch (fetchErr) {
 logger.error('[StudentService] Failed to fetch order from Razorpay: ' + fetchErr.message);
 throw {
 message: 'Unable to verify order with payment gateway at this time. Please retry in a few moments.',
 statusCode: 502
 };
 }

 if (!rzpOrder) {
 throw {
 message: 'Order details could not be retrieved from payment gateway.',
 statusCode: 502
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
 razorpayStatus: rzpOrder.status
 };
 payment.markModified('metadata');
 await payment.save();
 logger.error('[StudentService] Order not paid in full for order ID: ' + razorpayOrderId);
 throw { message: 'Payment verification failed: Order is not paid in full.', statusCode: 400 };
 }

 if (typeof rzpOrder.amount === 'number' && rzpOrder.amount !== expectedPaise) {
 payment.metadata = {
 ...(payment.metadata || {}),
 needsReview: true,
 reviewReason: 'Order amount mismatch',
 razorpayAmount: rzpOrder.amount,
 razorpayCurrency: rzpOrder.currency
 };
 payment.markModified('metadata');
 await payment.save();
 logger.error('[StudentService] Payment amount mismatch for order ID: ' + razorpayOrderId);
 throw { message: 'Payment amount mismatch: Order amount does not match payment total.', statusCode: 400 };
 }

 if (rzpOrder.currency && rzpOrder.currency.toUpperCase() !== (payment.currency || 'INR').toUpperCase()) {
 payment.metadata = {
 ...(payment.metadata || {}),
 needsReview: true,
 reviewReason: 'Currency mismatch',
 razorpayAmount: rzpOrder.amount,
 razorpayCurrency: rzpOrder.currency
 };
 payment.markModified('metadata');
 await payment.save();
 logger.error('[StudentService] Payment currency mismatch for order ID: ' + razorpayOrderId);
 throw { message: 'Payment currency mismatch.', statusCode: 400 };
 }

 // e) Only then set status 'success' and update the Application's paymentStatus
 payment.status = 'success';
 payment.razorpayPaymentId = razorpayPaymentId;
 payment.razorpaySignature = razorpaySignature;
 payment.paymentId = razorpayPaymentId;
 payment.paidAt = new Date();
 await payment.save();

 if (payment.applicationId) {
 await Application.findByIdAndUpdate(payment.applicationId, { paymentStatus: 'paid' });
 }

 return { verified: true, message: 'Payment verified successfully.', payment };
 }
}




// ── Private helper (not a class method) ──────────────────────────────────────
function calculateProfileCompletion(student) {
  let score = 0;
  const hasAvatar = student.userId && (
    (typeof student.userId === 'object' && student.userId.avatar) ||
    (typeof student.userId === 'string' && student.userId.length === 24)
  );
  const fields = [
    student.dateOfBirth,
    student.gender,
    student.address?.city,
    student.address?.state,
    student.academicDetails?.tenth?.percentage,
    student.academicDetails?.twelfth?.percentage,
    student.preferences?.courseInterest?.length > 0,
    student.preferences?.budget?.min,
    student.preferences?.preferredLocations?.length > 0,
    hasAvatar
  ];
  fields.forEach(f => { if (f) score++ });
  return Math.round((score / fields.length) * 100);
}

module.exports = new StudentService();
