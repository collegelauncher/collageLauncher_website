const mongoose = require("mongoose");
const User = require("../../database/models/User");
const Student = require("../../database/models/Student");
const College = require("../../database/models/College");
const Application = require("../../database/models/Application");
const Lead = require("../../database/models/Lead");
const Payment = require("../../database/models/Payment");
const Invoice = require("../../database/models/Invoice");
const Commission = require("../../database/models/Commission");
const CommissionRule = require("../../database/models/CommissionRule");
const Wallet = require("../../database/models/Wallet");
const Withdrawal = require("../../database/models/Withdrawal");
const Transaction = require("../../database/models/Transaction");
const KYC = require("../../database/models/KYC");
const Document = require("../../database/models/Document");
const FraudAlert = require("../../database/models/FraudAlert");
const Ticket = require("../../database/models/Ticket");
const Query = require("../../database/models/Query");
const Blog = require("../../database/models/Blog");
const Page = require("../../database/models/Page");
const Campaign = require("../../database/models/Campaign");
const Notification = require("../../database/models/Notification");
const Role = require("../../database/models/Role");
const Permission = require("../../database/models/Permission");
const {
  AuditLog,
  AUDIT_ACTIONS,
  AUDIT_TYPES,
} = require("../../database/models/AuditLog");
const Insight = require("../../database/models/Insight");
const GeneralSettings = require("../../database/models/GeneralSettings");
const PlatformSettings = require("../../database/models/PlatformSettings");
const CommissionSettings = require("../../database/models/CommissionSettings");
const PaymentGatewaySettings = require("../../database/models/PaymentGatewaySettings");
const SeoSettings = require("../../database/models/SeoSettings");
const NotificationSettings = require("../../database/models/NotificationSettings");
const RecommendationSettings = require("../../database/models/RecommendationSettings");
const CollegeFilterConfig = require("../../database/models/CollegeFilterConfig");
const Exam = require("../../database/models/Exam");
const Review = require("../../database/models/Review");

const { ROLES } = require("../../config/constants");
const {
  applyPaginationAndFilter,
  paginatedResponse,
} = require("../../common/utils/pagination");
const { generateCsv } = require("../../common/utils/csvUtil");
const logger = require("../../config/logger");
const { emitGlobalDashboardUpdate } = require("../../socket/socket");

class SuperAdminService {
  async getCommunicationThreads() {
    const CommunicationLog = require('../../database/models/CommunicationLog');
    const Lead = mongoose.model('Lead');
    const logs = await CommunicationLog.aggregate([
      { $sort: { createdAt: -1 } },
      { $group: { 
        _id: '$leadId', 
        latestMessage: { 
          $first: {
            _id: '$_id',
            type: '$type',
            direction: '$direction',
            content: '$content',
            status: '$status',
            createdAt: '$createdAt',
            leadId: '$leadId'
          }
        } 
      } }
    ]);
    await Lead.populate(logs, { path: 'latestMessage.leadId', select: 'name email phone status' });
    return logs.map(l => l.latestMessage);
  }

  async getCommunicationLogs(leadId) {
    const CommunicationLog = require('../../database/models/CommunicationLog');
    return await CommunicationLog.find({ leadId }).sort({ createdAt: 1 });
  }

  async sendManualCommunication(leadId, data, senderId) {
    const CommunicationLog = require('../../database/models/CommunicationLog');
    // In real scenario, call the notificationService to actually send via Twilio/SendGrid here.
    const log = await CommunicationLog.create({
      leadId,
      type: data.type,
      direction: 'outbound',
      senderId,
      content: data.content,
      status: 'sent'
    });
    return log;
  }

  // ─────────────────────────────────────────
  // SHARED HELPER: logActivity
  // ─────────────────────────────────────────
  async logActivity(userId, action, type, details = {}, ipAddress = "system") {
    try {
      await AuditLog.create({
        userId,
        action,
        type,
        metadata: details,
        ipAddress,
      });
    } catch (e) {
      /* never crash main flow */
    }
  }

  // ════════════════════════════════════════════
  // SECTION: USER MANAGEMENT
  // ════════════════════════════════════════════

  async getAllUsers(queryParams) {
    const baseQuery = { isDeleted: false };
    if (queryParams.role) baseQuery.role = queryParams.role;
    if (queryParams.status === "active") baseQuery.isActive = true;
    if (queryParams.status === "inactive") baseQuery.isActive = false;
    if (queryParams.search) {
      const regex = new RegExp(queryParams.search, "i");
      baseQuery.$or = [{ name: regex }, { email: regex }, { phone: regex }];
    }
    if (queryParams.startDate || queryParams.endDate) {
      baseQuery.createdAt = {};
      if (queryParams.startDate)
        baseQuery.createdAt.$gte = new Date(queryParams.startDate);
      if (queryParams.endDate)
        baseQuery.createdAt.$lte = new Date(queryParams.endDate);
    }

    const { filter, skip, limit, sort, page } = applyPaginationAndFilter(
      baseQuery,
      queryParams,
    );
    const [users, total] = await Promise.all([
      User.find(filter)
        .select("-password -refreshToken -refreshTokenExpires")
        .sort(sort)
        .skip(skip)
        .limit(limit),
      User.countDocuments(filter),
    ]);
    return paginatedResponse(users, total, page, limit);
  }

  async getUserById(userId) {
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      throw { message: "Invalid user ID.", statusCode: 400 };
    }
    const user = await User.findOne({ _id: userId, isDeleted: false }).select(
      "-password -refreshToken -refreshTokenExpires",
    );
    if (!user) throw { message: "User not found.", statusCode: 404 };
    return user;
  }

  async createUser(userData, ipAddress) {
    const { name, email, phone, password, role, isActive, isVerified } =
      userData;
    const exists = await User.findOne({ $or: [{ email }, { phone }] });
    if (exists)
      throw {
        message: "User with this email or phone already exists.",
        statusCode: 409,
      };
    const user = await User.create({
      name,
      email,
      phone,
      password,
      role,
      isActive,
      isVerified,
    });
    if (role === ROLES.STUDENT) {
      const existingStudent = await Student.findOne({ userId: user._id });
      if (!existingStudent) {
        await Student.create({ userId: user._id });
      }
    }
    if (role === ROLES.COLLEGE) {
      const existingCollege = await College.findOne({ createdBy: user._id, isDeleted: false });
      if (!existingCollege) {
        const baseSlug = name.toLowerCase().trim()
          .replace(/[^a-z0-9\s-]/g, '')
          .replace(/\s+/g, '-')
        let slug = baseSlug
        const slugExists = await College.findOne({ slug, isDeleted: false })
        if (slugExists) slug = `${baseSlug}-${Date.now().toString().slice(-4)}`

        await College.create({
          name: name.trim(),
          slug,
          email: email.toLowerCase().trim(),
          phone: phone.trim(),
          status: 'pending',
          createdBy: user._id
        })
      }
    }
    if (role === ROLES.AGENT) {
      await Wallet.create({ userId: user._id });
      const Agent = require("../../database/models/Agent");
      const existingAgent = await Agent.findOne({ userId: user._id });
      if (!existingAgent) {
        await Agent.create({
          userId: user._id,
          employeeId: userData.employeeId || `AGT${Date.now().toString().slice(-6)}`,
          department: userData.department || 'Admissions',
          phoneNumber: user.phone || 'Not Provided',
          address: userData.address || 'Not Provided',
          city: userData.city || 'Not Provided',
          state: userData.state || 'Not Provided',
          country: userData.country || 'India',
          pincode: userData.pincode || '000000'
        });
      }
    }
    if (role === ROLES.COUNSELOR) {
      const Counselor = require("../../database/models/Counselor");
      const existingCounselor = await Counselor.findOne({ userId: user._id });
      if (!existingCounselor) {
        await Counselor.create({
          userId: user._id,
          employeeId: userData.employeeId || `EMP${Date.now().toString().slice(-6)}`,
          department: userData.department || 'General',
          phoneNumber: user.phone || 'Not Provided',
          address: userData.address || 'Not Provided',
          city: userData.city || 'Not Provided',
          state: userData.state || 'Not Provided',
          country: userData.country || 'India',
          pincode: userData.pincode || '000000'
        });
      }
    }
    await this.logActivity(
      user._id,
      AUDIT_ACTIONS.CREATED,
      AUDIT_TYPES.USERS,
      { role },
      ipAddress,
    );
    emitGlobalDashboardUpdate("user-created", {
      userId: user._id,
      role: user.role,
      createdAt: user.createdAt,
    });
    return user;
  }

  async updateUser(userId, updateData, ipAddress) {
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      throw { message: "Invalid user ID.", statusCode: 400 };
    }
    const allowed = ["name", "phone", "email", "role", "isActive", "isVerified"];
    const updates = {};
    allowed.forEach((f) => {
      if (updateData[f] !== undefined) updates[f] = updateData[f];
    });
    const user = await User.findOneAndUpdate(
      { _id: userId, isDeleted: false },
      { $set: updates },
      { new: true, runValidators: true },
    ).select("-password -refreshToken -refreshTokenExpires");
    if (!user) throw { message: "User not found.", statusCode: 404 };

    if (updates.role === ROLES.COLLEGE) {
      const existingCollege = await College.findOne({ createdBy: userId, isDeleted: false });
      if (!existingCollege) {
        const baseSlug = user.name.toLowerCase().trim()
          .replace(/[^a-z0-9\s-]/g, '')
          .replace(/\s+/g, '-')
        let slug = baseSlug
        const slugExists = await College.findOne({ slug, isDeleted: false })
        if (slugExists) slug = `${baseSlug}-${Date.now().toString().slice(-4)}`

        await College.create({
          name: user.name.trim(),
          slug,
          email: user.email.toLowerCase().trim(),
          phone: user.phone.trim(),
          status: 'pending',
          createdBy: userId
        })
      }
    }
    if (updates.role === ROLES.STUDENT) {
      const existingStudent = await Student.findOne({ userId });
      if (!existingStudent) {
        await Student.create({ userId });
      }
    }
    if (updates.role === ROLES.AGENT) {
      const existingWallet = await Wallet.findOne({ userId });
      if (!existingWallet) {
        await Wallet.create({ userId });
      }
      const Agent = require("../../database/models/Agent");
      const existingAgent = await Agent.findOne({ userId });
      if (!existingAgent) {
        await Agent.create({
          userId,
          employeeId: updateData.employeeId || `AGT${Date.now().toString().slice(-6)}`,
          department: updateData.department || 'Admissions',
          phoneNumber: user.phone || 'Not Provided',
          address: updateData.address || 'Not Provided',
          city: updateData.city || 'Not Provided',
          state: updateData.state || 'Not Provided',
          country: updateData.country || 'India',
          pincode: updateData.pincode || '000000'
        });
      }
    }

    await this.logActivity(
      userId,
      AUDIT_ACTIONS.UPDATED,
      AUDIT_TYPES.USERS,
      updates,
      ipAddress,
    );
    emitGlobalDashboardUpdate("user-updated", { userId: user._id, updates });
    return user;
  }

  async deleteUser(userId, ipAddress) {
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      throw { message: "Invalid user ID.", statusCode: 400 };
    }
    const user = await User.findByIdAndUpdate(
      userId,
      { isDeleted: true, deletedAt: new Date() },
      { new: true },
    );
    if (!user) throw { message: "User not found.", statusCode: 404 };
    await this.logActivity(
      userId,
      AUDIT_ACTIONS.DELETED,
      AUDIT_TYPES.USERS,
      {},
      ipAddress,
    );
    emitGlobalDashboardUpdate("user-deleted", { userId });
    return { message: "User deleted successfully." };
  }

  async updateUserStatus(userId, status, ipAddress) {
    const validMap = {
      active: { isActive: true, isBlocked: false },
      inactive: { isActive: false },
      blocked: { isActive: false, isBlocked: true },
    };
    if (!validMap[status]) {
      throw {
        message: "Invalid status. Use: active | inactive | blocked",
        statusCode: 400,
      };
    }
    const user = await User.findByIdAndUpdate(
      userId,
      { $set: validMap[status] },
      { new: true },
    ).select("-password -refreshToken -refreshTokenExpires");
    if (!user) throw { message: "User not found.", statusCode: 404 };
    await this.logActivity(
      userId,
      AUDIT_ACTIONS.STATUS_CHANGED,
      AUDIT_TYPES.USERS,
      { status },
      ipAddress,
    );
    return user;
  }

  async resetUserPassword(userId, newPassword, ipAddress) {
    const user = await User.findById(userId);
    if (!user) throw { message: "User not found.", statusCode: 404 };
    user.password = newPassword;
    await user.save();
    await this.logActivity(
      userId,
      AUDIT_ACTIONS.UPDATED,
      AUDIT_TYPES.AUTH,
      { action: "password_reset" },
      ipAddress,
    );
    return { message: "Password reset successfully." };
  }

  async forceLogoutUser(userId, ipAddress) {
    const user = await User.findById(userId);
    if (!user) throw { message: "User not found.", statusCode: 404 };
    user.forceLoggedOut = true;
    user.refreshToken = undefined;
    user.refreshTokenExpires = undefined;
    await user.save();
    await this.logActivity(
      userId,
      AUDIT_ACTIONS.UPDATED,
      AUDIT_TYPES.AUTH,
      { action: "force_logout" },
      ipAddress,
    );
    return { message: "User logged out successfully." };
  }

  async getUserStats(filters = {}) {
    const base = { ...filters, isDeleted: false };
    const [total, active, inactive] = await Promise.all([
      User.countDocuments(base),
      User.countDocuments({ ...base, isActive: true }),
      User.countDocuments({ ...base, isActive: false }),
    ]);
    return { total, active, inactive };
  }

  async getUserActivity(userId) {
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      throw { message: "Invalid user ID.", statusCode: 400 };
    }
    return AuditLog.find({ userId })
      .sort({ createdAt: -1 })
      .limit(50)
      .select("action type description metadata createdAt");
  }

  async exportUsers(queryParams) {
    const result = await this.getAllUsers({
      ...queryParams,
      limit: 10000,
      page: 1,
    });
    const headers = ["Name", "Email", "Phone", "Role", "Status", "Created At"];
    const rows = result.data.map((u) => ({
      Name: u.name || "N/A",
      Email: u.email || "N/A",
      Phone: u.phone || "N/A",
      Role: u.role || "N/A",
      Status: u.isActive ? "Active" : "Inactive",
      "Created At": u.createdAt
        ? new Date(u.createdAt).toISOString().substring(0, 19)
        : "N/A",
    }));
    return generateCsv(rows, headers);
  }

  // ════════════════════════════════════════════
  // SECTION: STUDENTS
  // ════════════════════════════════════════════

  async getAllStudents(queryParams) {
    const baseQuery = { isDeleted: { $ne: true } };
    if (queryParams.search) {
      const regex = new RegExp(queryParams.search, "i");
      const users = await User.find({
        $or: [{ name: regex }, { email: regex }],
      }).select("_id");
      baseQuery.userId = { $in: users.map((u) => u._id) };
    }
    if (queryParams.counselorId)
      baseQuery.assignedCounselorId = queryParams.counselorId;

    const { filter, skip, limit, sort, page } = applyPaginationAndFilter(
      baseQuery,
      queryParams,
    );
    const [students, total] = await Promise.all([
      Student.find(filter)
        .populate("userId", "name email phone")
        .populate("assignedCounselorId", "name")
        .sort(sort)
        .skip(skip)
        .limit(limit),
      Student.countDocuments(filter),
    ]);
    return paginatedResponse(students, total, page, limit);
  }

  async getStudentStats() {
    const [total, assigned] = await Promise.all([
      Student.countDocuments({ isDeleted: { $ne: true } }),
      Student.countDocuments({
        assignedCounselorId: { $ne: null },
        isDeleted: { $ne: true },
      }),
    ]);
    return { total, assigned };
  }

  async getStudentById(studentId) {
    if (!mongoose.Types.ObjectId.isValid(studentId)) {
      throw { message: "Invalid student ID.", statusCode: 400 };
    }
    return Student.findOne({ _id: studentId })
      .populate("userId", "name email phone")
      .populate("assignedCounselorId", "name");
  }

  async createStudent(studentData) {
    const {
      name,
      email,
      phone,
      password = "student@123",
      role = ROLES.STUDENT,
      rollNumber,
    } = studentData;

    // Only check for duplicate if rollNumber is actually provided
    let finalRollNumber = undefined;
    if (rollNumber !== undefined && rollNumber !== null && rollNumber !== "") {
      const existingRoll = await Student.findOne({ rollNumber });
      if (existingRoll) {
        finalRollNumber = undefined; // silently skip — no error thrown
      } else {
        finalRollNumber = rollNumber;
      }
    }

    const existingEmail = await User.findOne({ email });
    if (existingEmail)
      throw { message: "Email already exists.", statusCode: 409 };

    const existingPhone = await User.findOne({ phone });
    if (existingPhone)
      throw { message: "Phone number already exists.", statusCode: 409 };

    const user = await User.create({ name, email, phone, password, role });
    const student = await Student.create({
      userId: user._id,
      ...(finalRollNumber ? { rollNumber: finalRollNumber } : {}),
      preferences: studentData.preferences,
    });

    emitGlobalDashboardUpdate("student-created", {
      studentId: student._id,
      userId: user._id,
    });
    return { user, student };
  }

  async updateStudent(studentId, updateData) {
    if (!mongoose.Types.ObjectId.isValid(studentId)) {
      throw { message: "Invalid student ID.", statusCode: 400 };
    }
    const student = await Student.findById(studentId);
    if (!student) throw { message: "Student not found.", statusCode: 404 };

    if (updateData.name !== undefined || updateData.phone !== undefined) {
      const userUpdates = {};
      if (updateData.name !== undefined) userUpdates.name = updateData.name;
      if (updateData.phone !== undefined) userUpdates.phone = updateData.phone;
      await User.findByIdAndUpdate(student.userId, { $set: userUpdates });
    }

    const allowed = ["preferences", "assignedCounselorId", "dateOfBirth"];
    const updates = {};
    allowed.forEach((f) => {
      if (updateData[f] !== undefined) updates[f] = updateData[f];
    });
    return Student.findByIdAndUpdate(
      studentId,
      { $set: updates },
      { new: true },
    );
  }

  async deleteStudent(studentId) {
    if (!mongoose.Types.ObjectId.isValid(studentId)) {
      throw { message: "Invalid student ID.", statusCode: 400 };
    }
    const student = await Student.findByIdAndDelete(studentId);
    if (!student) throw { message: "Student not found.", statusCode: 404 };
    await User.findByIdAndDelete(student.userId);
    emitGlobalDashboardUpdate("student-deleted", { studentId });
    return { message: "Student deleted." };
  }

  async updateStudentStatus(studentId, status) {
    if (!mongoose.Types.ObjectId.isValid(studentId)) {
      throw { message: "Invalid student ID.", statusCode: 400 };
    }
    const student = await Student.findById(studentId);
    if (!student) {
      throw { message: "Student not found.", statusCode: 404 };
    }
    const user = await User.findByIdAndUpdate(
      student.userId,
      { isActive: status === "active" },
      { new: true }
    );
    if (!user) {
      throw { message: "User not found for this student.", statusCode: 404 };
    }
    return Student.findById(studentId)
      .populate("userId", "name email phone isActive");
  }

  async assignCounselorToStudent(studentId, counselorId) {
    if (!mongoose.Types.ObjectId.isValid(studentId)) {
      throw { message: "Invalid student ID.", statusCode: 400 };
    }
    const student = await Student.findByIdAndUpdate(
      studentId,
      { assignedCounselorId: counselorId },
      { new: true },
    );

    if (student && counselorId) {
      const user = await User.findById(student.userId).select('name');
      await Notification.create({
        userId: counselorId,
        title: 'New Student Assigned',
        message: `Student "${user?.name || 'Unknown'}" has been assigned to you.`,
        type: 'system',
        isRead: false
      });
      if (global.io) {
        global.io.to('user:' + counselorId.toString()).emit('new_notification', {
          title: 'New Student Assigned',
          message: `Student "${user?.name || 'Unknown'}" has been assigned to you.`,
          type: 'system'
        });
      }
    }

    emitGlobalDashboardUpdate("student-updated", { studentId, counselorId });
    return student;
  }

  async exportStudents(queryParams) {
    const result = await this.getAllStudents({
      ...queryParams,
      limit: 10000,
      page: 1,
    });
    const headers = ["Student", "Email", "Phone", "Created At"];
    const rows = result.data.map((s) => ({
      Student: s.userId?.name || "N/A",
      Email: s.userId?.email || "N/A",
      Phone: s.userId?.phone || "N/A",
      "Created At": s.createdAt
        ? new Date(s.createdAt).toISOString().substring(0, 10)
        : "N/A",
    }));
    return generateCsv(rows, headers);
  }

  // ════════════════════════════════════════════
  // SECTION: COLLEGES
  // ════════════════════════════════════════════

  async getAllColleges(queryParams) {
    const baseQuery = { isDeleted: false };
    if (queryParams.search) {
      const regex = new RegExp(queryParams.search, "i");
      baseQuery.$or = [
        { name: regex },
        { email: regex },
        { "location.city": regex },
        { "location.state": regex },
      ];
    }
    if (queryParams.status) baseQuery.status = queryParams.status;
    if (queryParams.type) baseQuery.type = queryParams.type;
    if (queryParams.city)
      baseQuery["location.city"] = new RegExp(queryParams.city, "i");
    if (queryParams.state)
      baseQuery["location.state"] = new RegExp(queryParams.state, "i");
    if (queryParams.isVerified !== undefined)
      baseQuery.isVerified = queryParams.isVerified === "true";

    const { filter, skip, limit, sort, page } = applyPaginationAndFilter(
      baseQuery,
      queryParams,
    );
    const [colleges, total] = await Promise.all([
      College.find(filter)
        .populate("createdBy", "name email")
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .lean(),
      College.countDocuments(filter),
    ]);
    return paginatedResponse(colleges, total, page, limit);
  }

  async getCollegeStats() {
    const [total, approved, pending, rejected] = await Promise.all([
      College.countDocuments({ isDeleted: false }),
      College.countDocuments({ isDeleted: false, status: "approved" }),
      College.countDocuments({ isDeleted: false, status: "pending" }),
      College.countDocuments({ isDeleted: false, status: "rejected" }),
    ]);
    return { total, approved, pending, rejected };
  }

  async getCollegeById(collegeId) {
    if (!mongoose.Types.ObjectId.isValid(collegeId)) {
      throw { message: "Invalid college ID.", statusCode: 400 };
    }
    const college = await College.findOne({ _id: collegeId, isDeleted: false })
      .populate("createdBy", "name email")
      .lean();
    if (!college) throw { message: "College not found.", statusCode: 404 };
    return college;
  }

  async createCollege(collegeData) {
    const college = await College.create(collegeData);
    emitGlobalDashboardUpdate("college-created", { collegeId: college._id });
    return college;
  }

  async updateCollege(collegeId, updateData) {
    if (!mongoose.Types.ObjectId.isValid(collegeId)) {
      throw { message: "Invalid college ID.", statusCode: 400 };
    }
    const college = await College.findOneAndUpdate(
      { _id: collegeId, isDeleted: false },
      { $set: updateData },
      { new: true },
    );
    emitGlobalDashboardUpdate("college-updated", { collegeId });
    return college;
  }

  async deleteCollege(collegeId) {
    if (!mongoose.Types.ObjectId.isValid(collegeId)) {
      throw { message: "Invalid college ID.", statusCode: 400 };
    }
    const college = await College.findByIdAndUpdate(
      collegeId,
      { isDeleted: true },
      { new: true },
    );
    emitGlobalDashboardUpdate("college-deleted", { collegeId });
    return { message: "College deleted." };
  }

  async addCollegeGalleryImages(collegeId, galleryImages) {
    if (!mongoose.Types.ObjectId.isValid(collegeId)) {
      throw { message: "Invalid college ID.", statusCode: 400 };
    }
    if (!Array.isArray(galleryImages) || galleryImages.length === 0) {
      throw { message: "Gallery images array is required.", statusCode: 400 };
    }
    const college = await College.findByIdAndUpdate(
      { _id: collegeId, isDeleted: false },
      { $push: { gallery: { $each: galleryImages } } },
      { new: true },
    );
    if (!college) throw { message: "College not found.", statusCode: 404 };
    emitGlobalDashboardUpdate("college-gallery-updated", { collegeId });
    return {
      message: `${galleryImages.length} image(s) added to gallery.`,
      totalGalleryImages: college.gallery.length,
    };
  }

  async updateCollegeStatus(collegeId, status) {
    if (!mongoose.Types.ObjectId.isValid(collegeId)) {
      throw { message: "Invalid college ID.", statusCode: 400 };
    }
    const validStatuses = ["pending", "approved", "rejected", "suspended"];
    if (!validStatuses.includes(status)) {
      throw {
        message: `Invalid status. Must be one of: ${validStatuses.join(", ")}`,
        statusCode: 400,
      };
    }
    const updateFields = { status };
    if (status === "approved") {
      updateFields.isVerified = true;
      updateFields.approvedAt = new Date();
    } else if (status === "rejected" || status === "suspended") {
      updateFields.isVerified = false;
    }
    const college = await College.findByIdAndUpdate(collegeId, updateFields, {
      new: true,
    })
      .populate("createdBy", "name email")
      .lean();
    if (!college) throw { message: "College not found.", statusCode: 404 };
    emitGlobalDashboardUpdate("college-status-updated", { collegeId, status });
    return college;
  }

  async exportColleges(queryParams) {
    const result = await this.getAllColleges({
      ...queryParams,
      limit: 10000,
      page: 1,
    });
    const headers = [
      "College",
      "Email",
      "Phone",
      "Type",
      "City",
      "State",
      "Status",
      "Verified",
      "Courses",
      "NIRF Ranking",
      "Established Year",
      "Created At",
    ];
    const rows = result.data.map((c) => ({
      College: c.name || "N/A",
      Email: c.email || "N/A",
      Phone: c.phone || "N/A",
      Type: c.type || "N/A",
      City: c.location?.city || "N/A",
      State: c.location?.state || "N/A",
      Status: c.status || "N/A",
      Verified: c.isVerified ? "Yes" : "No",
      Courses: Array.isArray(c.courses) ? c.courses.length : 0,
      "NIRF Ranking": c.nirfRanking || "N/A",
      "Established Year": c.establishedYear || "N/A",
      "Created At": c.createdAt
        ? new Date(c.createdAt).toISOString().substring(0, 10)
        : "N/A",
    }));
    return generateCsv(rows, headers);
  }

  // ════════════════════════════════════════════
  // SECTION: APPLICATIONS
  // ════════════════════════════════════════════

  async getAllApplications(queryParams) {
    const baseQuery = { isDeleted: false };
    if (queryParams.status) baseQuery.status = queryParams.status;
    if (queryParams.collegeId) baseQuery.collegeId = queryParams.collegeId;

    const { filter, skip, limit, sort, page } = applyPaginationAndFilter(
      baseQuery,
      queryParams,
    );
    const [applications, total] = await Promise.all([
      Application.find(filter)
        .populate({
          path: "studentId",
          populate: {
            path: "userId",
            select: "name email phone"
          }
        })
        .populate("collegeId")
        .populate("assignedCounselor", "name email phone")
        .sort(sort)
        .skip(skip)
        .limit(limit),
      Application.countDocuments(filter),
    ]);
    return paginatedResponse(applications, total, page, limit);
  }

  async getApplicationById(applicationId) {
    if (!mongoose.Types.ObjectId.isValid(applicationId)) {
      throw { message: "Invalid application ID.", statusCode: 400 };
    }
    return Application.findOne({ _id: applicationId, isDeleted: false })
      .populate({
        path: "studentId",
        populate: {
          path: "userId",
          select: "name email phone"
        }
      })
      .populate("collegeId")
      .populate("assignedCounselor", "name email phone");
  }

  async updateApplicationStatus(applicationId, status, userId) {
    if (!mongoose.Types.ObjectId.isValid(applicationId)) {
      throw { message: "Invalid application ID.", statusCode: 400 };
    }
    const app = await Application.findByIdAndUpdate(
      applicationId,
      { status },
      { new: true },
    );
    emitGlobalDashboardUpdate("application-updated", { applicationId, status });

    // Socket emit
    const { emitToUser } = require("../../socket/socket");
    if (app && app.studentId) {
      const student = await Student.findById(app.studentId).populate("userId");
      if (student && student.userId) {
        emitToUser(
          student.userId._id || student.userId,
          "application_updated",
          {
            applicationId,
            status,
            collegeName: app.collegeName || "College",
            message: "Your application status changed to " + status,
          },
        );
      }
    }

    return app;
  }

  async deleteApplication(applicationId) {
    if (!mongoose.Types.ObjectId.isValid(applicationId)) {
      throw { message: "Invalid application ID.", statusCode: 400 };
    }
    const app = await Application.findByIdAndUpdate(
      applicationId,
      { isDeleted: true },
      { new: true },
    );
    emitGlobalDashboardUpdate("application-deleted", { applicationId });
    return { message: "Application deleted." };
  }

  async assignCounselorToApplication(applicationId, counselorId) {
    if (!mongoose.Types.ObjectId.isValid(applicationId)) {
      throw { message: "Invalid application ID.", statusCode: 400 };
    }
    const app = await Application.findByIdAndUpdate(
      applicationId,
      { assignedCounselor: counselorId },
      { new: true },
    );
    emitGlobalDashboardUpdate("application-updated", {
      applicationId,
      counselorId,
    });
    return app;
  }

  async exportApplications(queryParams) {
    const result = await this.getAllApplications({
      ...queryParams,
      limit: 10000,
      page: 1,
    });
    const headers = [
      "Course",
      "Student",
      "Student Email",
      "College",
      "Status",
      "Payment Status",
      "Application Fee",
      "Created At",
    ];
    const rows = result.data.map((a) => ({
      Course: a.course || "N/A",
      Student: a.studentId?.userId?.name || "N/A",
      "Student Email": a.studentId?.userId?.email || "N/A",
      College: a.collegeId?.name || "N/A",
      Status: a.status || "N/A",
      "Payment Status": a.paymentStatus || "N/A",
      "Application Fee": a.applicationFee ?? "N/A",
      "Created At": a.createdAt
        ? new Date(a.createdAt).toISOString().substring(0, 10)
        : "N/A",
    }));
    return generateCsv(rows, headers);
  }

  async getApplicationStats() {
    const [
      total,
      pending,
      reviewed,
      approved,
      rejected,
      admitted,
      enrolled,
      completed,
      withdrawn,
      paid,
      assigned,
    ] = await Promise.all([
      Application.countDocuments({ isDeleted: false }),
      Application.countDocuments({ isDeleted: false, status: "pending" }),
      Application.countDocuments({ isDeleted: false, status: "reviewed" }),
      Application.countDocuments({ isDeleted: false, status: "approved" }),
      Application.countDocuments({ isDeleted: false, status: "rejected" }),
      Application.countDocuments({ isDeleted: false, status: "admitted" }),
      Application.countDocuments({ isDeleted: false, status: "enrolled" }),
      Application.countDocuments({ isDeleted: false, status: "completed" }),
      Application.countDocuments({ isDeleted: false, status: "withdrawn" }),
      Application.countDocuments({ isDeleted: false, paymentStatus: "paid" }),
      Application.countDocuments({
        isDeleted: false,
        assignedCounselor: { $ne: null },
      }),
    ]);
    return {
      total,
      pending,
      reviewed,
      approved,
      rejected,
      admitted,
      enrolled,
      completed,
      withdrawn,
      paid,
      assigned,
    };
  }

  // ════════════════════════════════════════════
  // SECTION: LEADS
  // ════════════════════════════════════════════

  async getAllLeads(queryParams) {
    const baseQuery = { isDeleted: false };
    if (queryParams.status) baseQuery.status = queryParams.status;
    if (queryParams.assignedTo) baseQuery.assignedTo = queryParams.assignedTo;

    const { filter, skip, limit, sort, page } = applyPaginationAndFilter(
      baseQuery,
      queryParams,
    );
    const [leads, total] = await Promise.all([
      Lead.find(filter).sort(sort).skip(skip).limit(limit),
      Lead.countDocuments(filter),
    ]);
    return paginatedResponse(leads, total, page, limit);
  }

  async getLeadsStats() {
    const [total, newLeads] = await Promise.all([
      Lead.countDocuments({ isDeleted: false }),
      Lead.countDocuments({ isDeleted: false, status: "new" }),
    ]);
    return { total, new: newLeads };
  }

  async getLeadById(leadId) {
    if (!mongoose.Types.ObjectId.isValid(leadId)) {
      throw { message: "Invalid lead ID.", statusCode: 400 };
    }
    return Lead.findOne({ _id: leadId, isDeleted: false })
      .populate("campaignId", "name")
      .populate("collegeInterest", "name logo slug")
      .populate("assignedTo", "name email phone role")
      .populate("notes.addedBy", "name role");
  }

  async getLeadVisitorHistory(leadId) {
    const VisitorEvent = require('../../database/models/VisitorEvent');
    if (!mongoose.Types.ObjectId.isValid(leadId)) {
      throw { message: "Invalid lead ID.", statusCode: 400 };
    }
    return VisitorEvent.find({ leadId })
      .sort({ createdAt: -1 })
      .populate('collegeId', 'name logo slug');
  }

  async createLead(leadData) {
    const lead = await Lead.create(leadData);
    emitGlobalDashboardUpdate("lead-created", { leadId: lead._id });
    return lead;
  }

  async updateLead(leadId, updateData) {
    if (!mongoose.Types.ObjectId.isValid(leadId)) {
      throw { message: "Invalid lead ID.", statusCode: 400 };
    }
    const lead = await Lead.findByIdAndUpdate(
      leadId,
      { $set: updateData },
      { new: true },
    );
    emitGlobalDashboardUpdate("lead-updated", { leadId });
    return lead;
  }

  async updateLeadStatus(leadId, status) {
    if (!mongoose.Types.ObjectId.isValid(leadId)) {
      throw { message: "Invalid lead ID.", statusCode: 400 };
    }
    const lead = await Lead.findByIdAndUpdate(
      leadId,
      { status },
      { new: true },
    );
    emitGlobalDashboardUpdate("lead-updated", { leadId, status });
    return lead;
  }

  async deleteLead(leadId) {
    if (!mongoose.Types.ObjectId.isValid(leadId)) {
      throw { message: "Invalid lead ID.", statusCode: 400 };
    }
    const lead = await Lead.findByIdAndUpdate(
      leadId,
      { isDeleted: true },
      { new: true },
    );
    emitGlobalDashboardUpdate("lead-deleted", { leadId });
    return { message: "Lead deleted." };
  }

  async assignLead(leadId, assignedTo) {
    if (!mongoose.Types.ObjectId.isValid(leadId)) {
      throw { message: "Invalid lead ID.", statusCode: 400 };
    }
    const lead = await Lead.findByIdAndUpdate(
      leadId,
      { assignedTo, status: "assigned" },
      { new: true },
    );
    emitGlobalDashboardUpdate("lead-assigned", { leadId, assignedTo });
    return lead;
  }

  async exportLeads(queryParams) {
    const result = await this.getAllLeads({
      ...queryParams,
      limit: 10000,
      page: 1,
    });
    const headers = ["Name", "Email", "Phone", "Status", "Created At"];
    const rows = result.data.map((l) => ({
      Name: l.name || "N/A",
      Email: l.email || "N/A",
      Phone: l.phone || "N/A",
      Status: l.status || "N/A",
      "Created At": l.createdAt
        ? new Date(l.createdAt).toISOString().substring(0, 10)
        : "N/A",
    }));
    return generateCsv(rows, headers);
  }

  // ════════════════════════════════════════════
  // SECTION: COUNSELORS
  // ════════════════════════════════════════════

  async getAllCounselors(queryParams) {
    const baseQuery = { role: ROLES.COUNSELOR, isDeleted: false };
    if (queryParams.search) {
      const regex = new RegExp(queryParams.search, "i");
      baseQuery.$or = [{ name: regex }, { email: regex }];
    }

    const { filter, skip, limit, sort, page } = applyPaginationAndFilter(
      baseQuery,
      queryParams,
    );
    const [counselors, total] = await Promise.all([
      User.find(filter)
        .select("-password -refreshToken")
        .sort(sort)
        .skip(skip)
        .limit(limit),
      User.countDocuments(filter),
    ]);
    return paginatedResponse(counselors, total, page, limit);
  }

  async getCounselorStats() {
    const [total, active] = await Promise.all([
      User.countDocuments({ role: ROLES.COUNSELOR, isDeleted: false }),
      User.countDocuments({
        role: ROLES.COUNSELOR,
        isDeleted: false,
        isActive: true,
      }),
    ]);
    return { total, active };
  }

  async getCounselorById(counselorId) {
    if (!mongoose.Types.ObjectId.isValid(counselorId)) {
      throw { message: "Invalid counselor ID.", statusCode: 400 };
    }
    return User.findOne({
      _id: counselorId,
      role: ROLES.COUNSELOR,
      isDeleted: false,
    }).select("-password -refreshToken");
  }

  async createCounselor(counselorData) {
    const {
      name,
      email,
      phone,
      password,
      region,
      specialization,
      experience,
      bio,
    } = counselorData;
    const exists = await User.findOne({ $or: [{ email }, { phone }] });
    if (exists) throw { message: "User already exists.", statusCode: 409 };
    const counselor = await User.create({
      name,
      email,
      phone,
      password,
      region,
      specialization,
      experience,
      bio,
      role: ROLES.COUNSELOR,
    });
    const Counselor = require("../../database/models/Counselor");
    await Counselor.create({
      userId: counselor._id,
      employeeId: counselorData.employeeId || `EMP${Date.now().toString().slice(-6)}`,
      department: counselorData.department || 'General',
      phoneNumber: counselor.phone,
      address: counselorData.address || 'Not Provided',
      city: counselorData.city || 'Not Provided',
      state: counselorData.state || 'Not Provided',
      country: counselorData.country || 'India',
      pincode: counselorData.pincode || '000000'
    });
    try {
      const emailService = require('../../shared-services/email.service');
      emailService.sendCounselorCredentials(counselor.email, counselor.name, password).catch(e => console.error('[CreateCounselor Email Error]:', e.message));
    } catch (e) {}
    emitGlobalDashboardUpdate("counselor-created", {
      counselorId: counselor._id,
    });
    return counselor;
  }

  async updateCounselor(counselorId, updateData) {
    if (!mongoose.Types.ObjectId.isValid(counselorId)) {
      throw { message: "Invalid counselor ID.", statusCode: 400 };
    }
    const counselor = await User.findOneAndUpdate(
      { _id: counselorId, role: ROLES.COUNSELOR },
      { $set: updateData },
      { new: true },
    ).select("-password -refreshToken");
    emitGlobalDashboardUpdate("counselor-updated", { counselorId });
    return counselor;
  }

  async deleteCounselor(counselorId) {
    if (!mongoose.Types.ObjectId.isValid(counselorId)) {
      throw { message: "Invalid counselor ID.", statusCode: 400 };
    }
    const counselor = await User.findByIdAndUpdate(
      counselorId,
      { isDeleted: true },
      { new: true },
    );
    const Counselor = require("../../database/models/Counselor");
    const counselorProfile = await Counselor.findOne({ userId: counselorId });
    if (counselorProfile) {
      counselorProfile.softDelete();
      await counselorProfile.save();
    }
    emitGlobalDashboardUpdate("counselor-deleted", { counselorId });
    return { message: "Counselor deleted." };
  }

  async updateCounselorStatus(counselorId, status) {
    if (!mongoose.Types.ObjectId.isValid(counselorId)) {
      throw { message: "Invalid counselor ID.", statusCode: 400 };
    }
    return User.findByIdAndUpdate(
      counselorId,
      { isActive: status === "active" },
      { new: true },
    );
  }

  async getCounselorStudents(counselorId) {
    if (!mongoose.Types.ObjectId.isValid(counselorId)) {
      throw { message: "Invalid counselor ID.", statusCode: 400 };
    }
    return Student.find({ assignedCounselorId: counselorId }).populate(
      "userId",
      "name email",
    );
  }

  async getCounselorPerformance(counselorId, queryParams) {
    if (!mongoose.Types.ObjectId.isValid(counselorId)) {
      throw { message: "Invalid counselor ID.", statusCode: 400 };
    }
    const [studentsCount, leadsCount] = await Promise.all([
      Student.countDocuments({ assignedCounselorId: counselorId }),
      Lead.countDocuments({ assignedTo: counselorId }),
    ]);
    return {
      counselorId,
      studentsHandled: studentsCount,
      leadsHandled: leadsCount,
    };
  }

  async assignStudentsToCounselor(counselorId, studentIds) {
    if (!mongoose.Types.ObjectId.isValid(counselorId)) {
      throw { message: "Invalid counselor ID.", statusCode: 400 };
    }
    await Student.updateMany(
      { _id: { $in: studentIds } },
      { assignedCounselorId: counselorId },
    );
    emitGlobalDashboardUpdate("counselor-assigned", {
      counselorId,
      studentIds,
    });
    return { assigned: studentIds.length };
  }

  async assignLeadsToCounselor(counselorId, leadIds) {
    if (!mongoose.Types.ObjectId.isValid(counselorId)) {
      throw { message: "Invalid counselor ID.", statusCode: 400 };
    }
    await Lead.updateMany(
      { _id: { $in: leadIds } },
      { assignedTo: counselorId, status: "assigned" },
    );
    emitGlobalDashboardUpdate("counselor-assigned", { counselorId, leadIds });
    return { assigned: leadIds.length };
  }

  async exportCounselors(queryParams) {
    const result = await this.getAllCounselors({
      ...queryParams,
      limit: 10000,
      page: 1,
    });
    const headers = ["Counselor", "Email", "Phone", "Status", "Created At"];
    const rows = result.data.map((c) => ({
      Counselor: c.name || "N/A",
      Email: c.email || "N/A",
      Phone: c.phone || "N/A",
      Status: c.isActive ? "Active" : "Inactive",
      "Created At": c.createdAt
        ? new Date(c.createdAt).toISOString().substring(0, 10)
        : "N/A",
    }));
    return generateCsv(rows, headers);
  }

  // ════════════════════════════════════════════
  // SECTION: AGENTS
  // ════════════════════════════════════════════

  async getAllAgents(queryParams) {
    const baseQuery = { role: ROLES.AGENT, isDeleted: false };
    if (queryParams.search) {
      const regex = new RegExp(queryParams.search, "i");
      baseQuery.$or = [{ name: regex }, { email: regex }];
    }

    const { filter, skip, limit, sort, page } = applyPaginationAndFilter(
      baseQuery,
      queryParams,
    );
    const [agents, total] = await Promise.all([
      User.find(filter)
        .select("-password -refreshToken")
        .sort(sort)
        .skip(skip)
        .limit(limit),
      User.countDocuments(filter),
    ]);
    return paginatedResponse(agents, total, page, limit);
  }

  async getAgentStats() {
    const [total, active, verified] = await Promise.all([
      User.countDocuments({ role: ROLES.AGENT, isDeleted: false }),
      User.countDocuments({
        role: ROLES.AGENT,
        isDeleted: false,
        isActive: true,
      }),
      User.countDocuments({
        role: ROLES.AGENT,
        isDeleted: false,
        isVerified: true,
      }),
    ]);
    return { total, active, verified };
  }

  async getAgentById(agentId) {
    if (!mongoose.Types.ObjectId.isValid(agentId)) {
      throw { message: "Invalid agent ID.", statusCode: 400 };
    }
    return User.findOne({
      _id: agentId,
      role: ROLES.AGENT,
      isDeleted: false,
    }).select("-password -refreshToken");
  }

  async createAgent(agentData) {
    const { name, email, phone, password } = agentData;
    const exists = await User.findOne({ $or: [{ email }, { phone }] });
    if (exists) throw { message: "User already exists.", statusCode: 409 };
    const agent = await User.create({
      name,
      email,
      phone,
      password,
      role: ROLES.AGENT,
      isVerified: false,
    });
    await Wallet.create({ userId: agent._id });
    await (require('../../database/models/Agent')).create({
      userId: agent._id,
      employeeId: agentData.employeeId || `AGT${Date.now().toString().slice(-6)}`,
      department: agentData.department || 'Admissions',
      phoneNumber: agent.phone,
      address: agentData.address || 'Not Provided',
      city: agentData.city || 'Not Provided',
      state: agentData.state || 'Not Provided',
      country: agentData.country || 'India',
      pincode: agentData.pincode || '000000'
    });
    emitGlobalDashboardUpdate("agent-created", { agentId: agent._id });
    return agent;
  }

  async updateAgent(agentId, updateData) {
    if (!mongoose.Types.ObjectId.isValid(agentId)) {
      throw { message: "Invalid agent ID.", statusCode: 400 };
    }
    const agent = await User.findOneAndUpdate(
      { _id: agentId, role: ROLES.AGENT },
      { $set: updateData },
      { new: true },
    ).select("-password -refreshToken");
    emitGlobalDashboardUpdate("agent-updated", { agentId });
    return agent;
  }

  async deleteAgent(agentId) {
    if (!mongoose.Types.ObjectId.isValid(agentId)) {
      throw { message: "Invalid agent ID.", statusCode: 400 };
    }
    const agent = await User.findByIdAndUpdate(
      agentId,
      { isDeleted: true },
      { new: true },
    );
    const agentProfile = await (require('../../database/models/Agent')).findOne({ userId: agentId });
    if (agentProfile) {
      agentProfile.softDelete();
      await agentProfile.save();
    }
    emitGlobalDashboardUpdate("agent-deleted", { agentId });
    return { message: "Agent deleted." };
  }

  async updateAgentStatus(agentId, status) {
    if (!mongoose.Types.ObjectId.isValid(agentId)) {
      throw { message: "Invalid agent ID.", statusCode: 400 };
    }
    return User.findByIdAndUpdate(
      agentId,
      { isActive: status === "active" },
      { new: true },
    );
  }

  async approveRejectAgent(agentId, isVerified) {
    if (!mongoose.Types.ObjectId.isValid(agentId)) {
      throw { message: "Invalid agent ID.", statusCode: 400 };
    }
    const agent = await User.findByIdAndUpdate(
      agentId,
      { isVerified },
      { new: true },
    );
    emitGlobalDashboardUpdate("agent-updated", { agentId, isVerified });
    return agent;
  }

  async exportAgents(queryParams) {
    const result = await this.getAllAgents({
      ...queryParams,
      limit: 10000,
      page: 1,
    });
    const headers = ["Agent", "Email", "Phone", "Status", "Created At"];
    const rows = result.data.map((a) => ({
      Agent: a.name || "N/A",
      Email: a.email || "N/A",
      Phone: a.phone || "N/A",
      Status: a.isActive ? "Active" : "Inactive",
      "Created At": a.createdAt
        ? new Date(a.createdAt).toISOString().substring(0, 10)
        : "N/A",
    }));
    return generateCsv(rows, headers);
  }

  async getAgentStudents(agentId) {
    if (!mongoose.Types.ObjectId.isValid(agentId)) {
      throw { message: "Invalid agent ID.", statusCode: 400 };
    }
    return Student.find({ referredBy: agentId }).populate(
      "userId",
      "name email",
    );
  }

  async getAgentEarnings(agentId) {
    if (!mongoose.Types.ObjectId.isValid(agentId)) {
      throw { message: "Invalid agent ID.", statusCode: 400 };
    }
    const commissions = await Commission.find({ agentId, status: "paid" });
    const total = commissions.reduce((sum, c) => sum + c.amount, 0);
    return { total, transactions: commissions.length };
  }

  async getAgentPayouts(agentId) {
    if (!mongoose.Types.ObjectId.isValid(agentId)) {
      throw { message: "Invalid agent ID.", statusCode: 400 };
    }
    const withdrawals = await Withdrawal.find({ userId: agentId }).sort({
      createdAt: -1,
    });
    return withdrawals;
  }

  async getAgentReferralStats(agentId, queryParams) {
    if (!mongoose.Types.ObjectId.isValid(agentId)) {
      throw { message: "Invalid agent ID.", statusCode: 400 };
    }
    const students = await Student.countDocuments({ referredBy: agentId });
    const leads = await Lead.countDocuments({ createdBy: agentId });
    return { students, leads };
  }

  async generateReferralLink(agentId) {
    if (!mongoose.Types.ObjectId.isValid(agentId)) {
      throw { message: "Invalid agent ID.", statusCode: 400 };
    }
    const agent = await User.findById(agentId).select("referralCode");
    let referralCode = agent?.referralCode;
    if (!referralCode && agent) {
      const { generateReferralCode } = require("../../common/utils/helpers");
      referralCode = generateReferralCode(agentId);
      agent.referralCode = referralCode;
      await agent.save();
    }
    const code = referralCode || agentId;
    const { LANDING_URL } = require("../../config/env");
    return {
      referralCode: code,
      link: `${LANDING_URL}/signup?ref=${code}`,
    };
  }

  async getAgentCommissions(agentId, queryParams) {
    if (!mongoose.Types.ObjectId.isValid(agentId)) {
      throw { message: "Invalid agent ID.", statusCode: 400 };
    }
    return Commission.find({ agentId }).sort({ createdAt: -1 });
  }

  // ════════════════════════════════════════════
  // SECTION: FINANCE — PAYMENTS
  // ════════════════════════════════════════════

  async getAllPayments(queryParams) {
    const baseQuery = { isDeleted: false };

    if (queryParams.userId) {
      if (!mongoose.Types.ObjectId.isValid(queryParams.userId))
        throw { message: "Invalid user ID.", statusCode: 400 };
      baseQuery.userId = queryParams.userId;
    }
    if (queryParams.applicationId) {
      if (!mongoose.Types.ObjectId.isValid(queryParams.applicationId))
        throw { message: "Invalid application ID.", statusCode: 400 };
      baseQuery.applicationId = queryParams.applicationId;
    }
    if (queryParams.studentId) {
      if (!mongoose.Types.ObjectId.isValid(queryParams.studentId))
        throw { message: "Invalid student ID.", statusCode: 400 };
      baseQuery.studentId = queryParams.studentId;
    }
    if (queryParams.status) baseQuery.status = queryParams.status;
    if (queryParams.paymentType)
      baseQuery.paymentType = queryParams.paymentType;
    if (queryParams.gateway) baseQuery.gateway = queryParams.gateway;
    if (queryParams.startDate || queryParams.endDate) {
      baseQuery.createdAt = {};
      if (queryParams.startDate)
        baseQuery.createdAt.$gte = new Date(queryParams.startDate);
      if (queryParams.endDate)
        baseQuery.createdAt.$lte = new Date(queryParams.endDate);
    }
    if (queryParams.search) {
      const regex = new RegExp(queryParams.search, "i");
      const users = await User.find({
        $or: [{ name: regex }, { email: regex }],
      }).select("_id");
      if (users.length) baseQuery.userId = { $in: users.map((u) => u._id) };
      else baseQuery.userId = null;
    }

    const { filter, skip, limit, sort, page } = applyPaginationAndFilter(
      baseQuery,
      queryParams,
    );
    const [payments, total] = await Promise.all([
      Payment.find(filter)
        .populate("userId", "name email role")
        .populate("applicationId", "collegeName courseName")
        .sort(sort)
        .skip(skip)
        .limit(limit),
      Payment.countDocuments(filter),
    ]);
    return paginatedResponse(payments, total, page, limit);
  }

  async getPaymentStats() {
    const [total, success, pending, failed, refunded, totalRevenue, avgAmount] =
      await Promise.all([
        Payment.countDocuments({ isDeleted: false }),
        Payment.countDocuments({ isDeleted: false, status: "success" }),
        Payment.countDocuments({ isDeleted: false, status: "pending" }),
        Payment.countDocuments({ isDeleted: false, status: "failed" }),
        Payment.countDocuments({ isDeleted: false, status: "refunded" }),
        Payment.aggregate([
          { $match: { status: "success", isDeleted: false } },
          { $group: { _id: null, total: { $sum: "$amount" } } },
        ]),
        Payment.aggregate([
          { $match: { status: "success", isDeleted: false } },
          { $group: { _id: null, avg: { $avg: "$amount" } } },
        ]),
      ]);
    const revenue = totalRevenue[0]?.total || 0;
    const avg = avgAmount[0]?.avg || 0;
    const gatewayBreakdown = await Payment.aggregate([
      { $match: { isDeleted: false } },
      { $group: { _id: "$gateway", count: { $sum: 1 } } },
    ]);
    return { total, success, pending, failed, refunded, totalPayments: total, successfulPayments: success, failedPayments: failed, pendingPayments: pending, refundedPayments: refunded, totalRevenue: revenue, averageAmount: Math.round(avg), gatewayBreakdown };
  }

  async getPaymentById(paymentId) {
    if (!mongoose.Types.ObjectId.isValid(paymentId)) {
      throw { message: "Invalid payment ID.", statusCode: 400 };
    }
    const payment = await Payment.findOne({ _id: paymentId, isDeleted: false })
      .populate("userId", "name email role phone")
      .populate("applicationId", "collegeName courseName status");
    if (!payment) throw { message: "Payment not found.", statusCode: 404 };
    return payment;
  }

  async updatePaymentStatus(paymentId, status) {
    if (!mongoose.Types.ObjectId.isValid(paymentId)) {
      throw { message: "Invalid payment ID.", statusCode: 400 };
    }
    const valid = ["pending", "success", "failed", "refunded"];
    if (!valid.includes(status)) {
      throw {
        message: "Invalid status. Use: pending | success | failed | refunded",
        statusCode: 400,
      };
    }
    const updateData = { status };
    if (status === "success") updateData.paidAt = new Date();
    const payment = await Payment.findOneAndUpdate(
      { _id: paymentId, isDeleted: false },
      { $set: updateData },
      { new: true },
    ).populate("userId", "name email role");
    if (!payment) throw { message: "Payment not found.", statusCode: 404 };
    await this.logActivity(null, "updated", "payments", { paymentId, status });
    return {
      _id: payment._id,
      amount: payment.amount,
      currency: payment.currency,
      status: payment.status,
      paidAt: payment.paidAt,
      userId: payment.userId,
    };
  }

  async exportPayments(queryParams) {
    const result = await this.getAllPayments({
      ...queryParams,
      limit: 10000,
      page: 1,
    });
    const headers = [
      "_id",
      "User Name",
      "Email",
      "Amount",
      "Currency",
      "Payment Type",
      "Status",
      "Gateway",
      "Payment ID",
      "Created At",
    ];
    const rows = result.data.map((p) => ({
      _id: p._id,
      "User Name": p.userId?.name || "N/A",
      Email: p.userId?.email || "N/A",
      Amount: p.amount || 0,
      Currency: p.currency || "INR",
      "Payment Type": p.paymentType || "N/A",
      Status: p.status || "N/A",
      Gateway: p.gateway || "N/A",
      "Payment ID": p.paymentId || "N/A",
      "Created At": p.createdAt
        ? new Date(p.createdAt).toISOString().substring(0, 10)
        : "N/A",
    }));
    return generateCsv(rows, headers);
  }

  async handleRefund(paymentId, amount, reason) {
    if (!mongoose.Types.ObjectId.isValid(paymentId)) {
      throw { message: 'Invalid payment ID.', statusCode: 400 };
    }
    const payment = await Payment.findOne({ _id: paymentId, isDeleted: false });
    if (!payment) throw { message: 'Payment not found.', statusCode: 404 };
    if (!['success', 'partially_refunded'].includes(payment.status)) {
      throw {
        message: 'Only successful or partially refunded payments can be refunded.',
        statusCode: 400,
      };
    }
    const numAmount = Number(amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      throw { message: 'Refund amount must be greater than zero.', statusCode: 400 };
    }
    const alreadyRefunded = Number(payment.refundAmount || 0);
    const maxRefundable = Number(payment.amount) - alreadyRefunded;
    if (maxRefundable <= 0) { 
      throw { message: 'This payment has already been fully refunded.', statusCode: 400 };
    }
    if (numAmount > maxRefundable) { 
      throw {
        message: 'Refund amount exceeds refundable balance. Maximum refundable: ' + maxRefundable,
        statusCode: 400,
      };
    }

    const rzpPaymentId = payment.razorpayPaymentId || payment.paymentId;
    if (!rzpPaymentId) {
      throw { 
        message: 'Cannot refund: No Razorpay payment ID found on record.',
        statusCode: 400,
      };
    }

    // Atomic claim BEFORE calling Razorpay: lock with expected refundAmount and lock timestamp (stale after 5m)
    const staleLockThreshold = new Date(Date.now() - 5 * 60 * 1000);
    const claim = await Payment.findOneAndUpdate(
      {
        _id: paymentId,
        isDeleted: false,
        status: { $in: ['success', 'partially_refunded'] },
        refundAmount: alreadyRefunded,
        $or: [
          { 'metadata.refundLockedAt': { $exists: false } },
          { 'metadata.refundLockedAt': null },
          { 'metadata.refundLockedAt': { $lt: staleLockThreshold } }
        ]
      },
      {
        $set: { 'metadata.refundLockedAt': new Date() }
      },
      { new: true }
    );

    if (!claim) {
      throw {
        message: 'Refund already in progress or payment state changed. Please retry.',
        statusCode: 409,
      };
    }

    const paymentService = require('../../shared-services/payment.service');
    let refundResult;
    try {
      refundResult = await paymentService.createRefund(rzpPaymentId, numAmount);
    } catch (rzpErr) {
      // Release lock on Razorpay failure
      await Payment.updateOne({ _id: paymentId }, { $unset: { 'metadata.refundLockedAt': 1 } });
      const errMsg = rzpErr.error?.description || rzpErr.message || (typeof rzpErr === 'string' ? rzpErr : 'Razorpay refund call failed');
      throw { 
        message: 'Gateway refund failed: ' + errMsg,
        statusCode: 400,
      };
    }

    if (!refundResult || !refundResult.id) {
      // Release lock
      await Payment.updateOne({ _id: paymentId }, { $unset: { 'metadata.refundLockedAt': 1 } });
      throw { 
        message: 'Razorpay did not return a valid refund ID. Database unchanged.',
        statusCode: 502,
      };
    }

    const refundId = refundResult.id;
    const totalRefunded = alreadyRefunded + numAmount;
    const newStatus = totalRefunded >= Number(payment.amount) ? 'refunded' : 'partially_refunded';

    let updatedPayment;
    try {
      const existingRefunds = Array.isArray(claim.metadata?.refunds) ? claim.metadata.refunds : [];
      const updatedRefunds = [...existingRefunds, { refundId, amount: numAmount, refundedAt: new Date(), reason }];

      updatedPayment = await Payment.findOneAndUpdate(
        { _id: paymentId, isDeleted: false },
        {
          $set: {
            status: newStatus,
            refundId,
            refundAmount: totalRefunded,
            refundedAt: new Date(),
            refundReason: reason,
            'metadata.refunds': updatedRefunds,
          },
          $unset: { 'metadata.refundLockedAt': 1 }
        },
        { new: true }
      );
    } catch (dbErr) {
      const logger = require('../../config/logger');
      logger.error('[CRITICAL] Razorpay refund succeeded (refundId: ' + refundId + ', amount: ' + numAmount + ') for payment ' + paymentId + ', but DB write failed: ' + dbErr.message);
      try {
        await Payment.updateOne(
          { _id: paymentId },
          {
            $set: {
              'metadata.refundReconcile': {
                refundId,
                amount: numAmount,
                attemptedAt: new Date(),
                error: dbErr.message
              }
            }
          }
        );
      } catch (recErr) { /* best-effort write */ }
      throw dbErr;
    }

    await this.logActivity(null, 'refunded', 'payments', {
      paymentId,
      amount: numAmount,
      reason,
      refundId,
      status: newStatus,
    });
    return {
      paymentId,
      originalAmount: payment.amount,
      refundAmount: numAmount,
      totalRefunded,
      status: newStatus,
      refundId,
      refundedAt: updatedPayment ? updatedPayment.refundedAt : new Date(),
      reason,
    };
  }

  // ════════════════════════════════════════════
  // SECTION: FINANCE — INVOICES
  // ════════════════════════════════════════════

  async getInvoices(queryParams) {
    const baseQuery = { isDeleted: false };
    if (queryParams.status) baseQuery.status = queryParams.status;
    if (queryParams.type) baseQuery.type = queryParams.type;
    if (queryParams.userId) {
      if (!mongoose.Types.ObjectId.isValid(queryParams.userId))
        throw { message: "Invalid user ID.", statusCode: 400 };
      baseQuery.userId = queryParams.userId;
    }
    if (queryParams.startDate || queryParams.endDate) {
      baseQuery.createdAt = {};
      if (queryParams.startDate)
        baseQuery.createdAt.$gte = new Date(queryParams.startDate);
      if (queryParams.endDate)
        baseQuery.createdAt.$lte = new Date(queryParams.endDate);
    }
    if (queryParams.search) {
      const regex = new RegExp(queryParams.search, "i");
      const users = await User.find({
        $or: [{ name: regex }, { email: regex }],
      }).select("_id");
      if (users.length) baseQuery.userId = { $in: users.map((u) => u._id) };
      else baseQuery.userId = { $in: [] };
    }

    const { filter, skip, limit, sort, page } = applyPaginationAndFilter(
      baseQuery,
      queryParams,
    );
    const [invoices, total] = await Promise.all([
      Invoice.find(filter)
        .populate("userId", "name email")
        .sort(sort)
        .skip(skip)
        .limit(limit),
      Invoice.countDocuments(filter),
    ]);
    return paginatedResponse(invoices, total, page, limit);
  }

  async getInvoiceStats() {
    const [total, draft, pending, paid, unpaid, cancelled] = await Promise.all([
      Invoice.countDocuments({ isDeleted: false }),
      Invoice.countDocuments({ isDeleted: false, status: "draft" }),
      Invoice.countDocuments({ isDeleted: false, status: "pending" }),
      Invoice.countDocuments({ isDeleted: false, status: "paid" }),
      Invoice.countDocuments({ isDeleted: false, status: "unpaid" }),
      Invoice.countDocuments({ isDeleted: false, status: "cancelled" }),
    ]);
    const totalAmount = await Invoice.aggregate([
      { $match: { isDeleted: false } },
      { $group: { _id: null, total: { $sum: "$total" } } },
    ]);
    const paidAmount = await Invoice.aggregate([
      { $match: { isDeleted: false, status: "paid" } },
      { $group: { _id: null, total: { $sum: "$total" } } },
    ]);
    return {
      total,
      draft,
      pending,
      paid,
      unpaid,
      cancelled,
      totalAmount: totalAmount[0]?.total || 0,
      paidAmount: paidAmount[0]?.total || 0,
    };
  }

  async createInvoice(data) {
    if (!data.items?.length)
      throw {
        message: "At least one invoice item is required.",
        statusCode: 400,
      };
    if (!data.total || !data.subtotal)
      throw { message: "Subtotal and total are required.", statusCode: 400 };
    const invoice = await Invoice.create(data);
    await this.logActivity(null, "created", "invoices", {
      invoiceId: invoice._id,
    });
    return invoice;
  }

  async downloadInvoice(invoiceId) {
    if (!mongoose.Types.ObjectId.isValid(invoiceId)) {
      throw { message: "Invalid invoice ID.", statusCode: 400 };
    }
    const invoice = await Invoice.findOne({ _id: invoiceId, isDeleted: false });
    if (!invoice) throw { message: "Invoice not found.", statusCode: 404 };

    if (!invoice.pdfUrl && !invoice.pdfS3Key) {
      try {
        const pdfService = require('../../shared-services/pdf.service');
        const userDoc = await User.findById(invoice.userId).select('name email phone');
        const { url, key } = await pdfService.generateInvoicePDF({
          invoiceNumber: invoice.invoiceNumber,
          invoiceDate:   new Date(invoice.createdAt).toLocaleDateString('en-IN'),
          dueDate:       invoice.dueDate ? new Date(invoice.dueDate).toLocaleDateString('en-IN') : 'N/A',
          status:        invoice.status,
          user:          userDoc,
          items:         invoice.items,
          subtotal:      invoice.subtotal,
          taxRate:       invoice.taxRate,
          tax:           invoice.tax,
          total:         invoice.total
        });
        invoice.pdfUrl   = url;
        invoice.pdfS3Key = key;
        await invoice.save();
      } catch (e) {
        console.error("PDF generation/upload failed in superAdmin.service:", e);
        throw { message: 'PDF not available. Please contact support.', statusCode: 404 };
      }
    }

    if (invoice.pdfS3Key) {
      try {
        const uploadService = require('../../shared-services/upload.service');
        const signedUrl = await uploadService.getSignedDownloadUrl(invoice.pdfS3Key, 3600);
        return { downloadUrl: signedUrl, invoiceNumber: invoice.invoiceNumber, expiresIn: 3600 };
      } catch (e) {}
    }

    return { downloadUrl: invoice.pdfUrl, invoiceNumber: invoice.invoiceNumber, expiresIn: null };
  }

  async updateInvoiceStatus(invoiceId, status) {
    if (!mongoose.Types.ObjectId.isValid(invoiceId)) {
      throw { message: "Invalid invoice ID.", statusCode: 400 };
    }
    const allowed = ["draft", "pending", "paid", "unpaid", "cancelled"];
    if (!allowed.includes(status)) {
      throw {
        message: `Invalid status. Valid: ${allowed.join(", ")}`,
        statusCode: 400,
      };
    }
    const invoice = await Invoice.findOneAndUpdate(
      { _id: invoiceId, isDeleted: false },
      { $set: { status, ...(status === "paid" ? { paidAt: new Date() } : {}) } },
      { new: true }
    );
    if (!invoice) throw { message: "Invoice not found.", statusCode: 404 };
    return invoice;
  }

  async getInvoiceById(invoiceId) {
    if (!mongoose.Types.ObjectId.isValid(invoiceId)) {
      throw { message: "Invalid invoice ID.", statusCode: 400 };
    }
    const invoice = await Invoice.findOne({
      _id: invoiceId,
      isDeleted: false,
    }).populate("userId", "name email phone");
    if (!invoice) throw { message: "Invoice not found.", statusCode: 404 };
    return invoice;
  }

  async exportInvoices(queryParams) {
    const result = await this.getInvoices({
      ...queryParams,
      limit: 10000,
      page: 1,
    });
    const headers = [
      "Invoice #",
      "Type",
      "User Name",
      "Email",
      "Subtotal",
      "Tax",
      "Total",
      "Status",
      "Due Date",
      "Created At",
    ];
    const rows = result.data.map((i) => ({
      "Invoice #": i.invoiceNumber || "N/A",
      Type: i.type || "N/A",
      "User Name": i.userId?.name || "N/A",
      Email: i.userId?.email || "N/A",
      Subtotal: i.subtotal || 0,
      Tax: i.tax || 0,
      Total: i.total || 0,
      Status: i.status || "N/A",
      "Due Date": i.dueDate
        ? new Date(i.dueDate).toISOString().substring(0, 10)
        : "N/A",
      "Created At": i.createdAt
        ? new Date(i.createdAt).toISOString().substring(0, 10)
        : "N/A",
    }));
    return generateCsv(rows, headers);
  }

  // ════════════════════════════════════════════
  // SECTION: FINANCE — REFUNDS
  // ════════════════════════════════════════════

  async getAllRefunds(queryParams) {
    const baseQuery = { status: { $in: ["refunded", "approved", "rejected"] }, isDeleted: false };
    if (queryParams.startDate || queryParams.endDate) {
      baseQuery.createdAt = {};
      if (queryParams.startDate)
        baseQuery.createdAt.$gte = new Date(queryParams.startDate);
      if (queryParams.endDate)
        baseQuery.createdAt.$lte = new Date(queryParams.endDate);
    }
    const { filter, skip, limit, sort, page } = applyPaginationAndFilter(
      baseQuery,
      queryParams,
    );
    const [refunds, total] = await Promise.all([
      Payment.find(filter)
        .populate("userId", "name email")
        .sort(sort)
        .skip(skip)
        .limit(limit),
      Payment.countDocuments(filter),
    ]);
    return paginatedResponse(refunds, total, page, limit);
  }

  async getRefundStats() {
    const [total, pending, approved, totalAmount, avgRefund] = await Promise.all([
      Payment.countDocuments({ status: { $in: ["refunded", "approved", "rejected"] }, isDeleted: false }),
      Payment.countDocuments({ status: "refunded", isDeleted: false }),
      Payment.countDocuments({ status: "approved", isDeleted: false }),
      Payment.aggregate([
        { $match: { status: { $in: ["refunded", "approved", "rejected"] }, isDeleted: false } },
        { $group: { _id: null, total: { $sum: "$refundAmount" } } },
      ]),
      Payment.aggregate([
        { $match: { status: { $in: ["refunded", "approved", "rejected"] }, isDeleted: false } },
        { $group: { _id: null, avg: { $avg: "$refundAmount" } } },
      ]),
    ]);
    return {
      total,
      pending,
      approved,
      totalAmount: totalAmount[0]?.total || 0,
      averageRefund: Math.round(avgRefund[0]?.avg || 0),
    };
  }

  async updateRefundStatus(refundId, status, adminId = null) {
    if (!mongoose.Types.ObjectId.isValid(refundId)) {
      throw { message: "Invalid refund ID.", statusCode: 400 };
    }
    const updated = await Payment.findByIdAndUpdate(refundId, { status }, { new: true });
    if (updated) {
      await this.logActivity(adminId, status === "approved" ? "refund_approved" : "refund_rejected", "payments", {
        refundId,
        paymentId: updated.paymentId,
        amount: updated.refundAmount || updated.amount
      });
    }
    return updated;
  }

  // ════════════════════════════════════════════
  // SECTION: FINANCE — GST REPORTS
  // ════════════════════════════════════════════

  async getGSTReports(queryParams) {
    const baseQuery = { status: "success", isDeleted: false };
    if (queryParams.startDate || queryParams.endDate) {
      baseQuery.createdAt = {};
      if (queryParams.startDate)
        baseQuery.createdAt.$gte = new Date(queryParams.startDate);
      if (queryParams.endDate)
        baseQuery.createdAt.$lte = new Date(queryParams.endDate);
    }
    const { filter, skip, limit, sort, page } = applyPaginationAndFilter(
      baseQuery,
      queryParams,
    );
    const [payments, total] = await Promise.all([
      Payment.find(filter)
        .populate("userId", "name email")
        .sort(sort)
        .skip(skip)
        .limit(limit),
      Payment.countDocuments(filter),
    ]);
    const formatted = payments.map((p) => ({
      paymentId: p._id,
      user: { name: p.userId?.name, email: p.userId?.email },
      amount: p.amount,
      currency: p.currency,
      paymentType: p.paymentType,
      gst: p.amount * 0.18,
      status: p.status,
      paidAt: p.paidAt || null,
      createdAt: p.createdAt,
    }));
    const result = paginatedResponse(formatted, total, page, limit);
    result.summary = {
      totalPayments: total,
      totalGST: formatted.reduce((s, r) => s + (r.gst || 0), 0),
    };
    return result;
  }

  async exportGSTReports(queryParams) {
    const result = await this.getGSTReports({
      ...queryParams,
      limit: 10000,
      page: 1,
    });
    const headers = [
      "Payment ID",
      "User Name",
      "Email",
      "Amount",
      "GST (18%)",
      "Payment Type",
      "Status",
      "Paid At",
    ];
    const rows = result.data.map((r) => ({
      "Payment ID": r.paymentId,
      "User Name": r.user?.name || "N/A",
      Email: r.user?.email || "N/A",
      Amount: r.amount || 0,
      "GST (18%)": r.gst || 0,
      "Payment Type": r.paymentType || "N/A",
      Status: r.status || "N/A",
      "Paid At": r.paidAt
        ? new Date(r.paidAt).toISOString().substring(0, 10)
        : "N/A",
    }));
    return generateCsv(rows, headers);
  }

  // ════════════════════════════════════════════
  // SECTION: FINANCE — COMMISSIONS
  // ════════════════════════════════════════════

  async getAllCommissions(queryParams) {
    const baseQuery = {};
    if (queryParams.agentId) baseQuery.agentId = queryParams.agentId;
    if (queryParams.status) baseQuery.status = queryParams.status;
    const { filter, skip, limit, sort, page } = applyPaginationAndFilter(
      baseQuery,
      queryParams,
    );
    const [commissions, total] = await Promise.all([
      Commission.find(filter)
        .populate("agentId", "name email")
        .sort(sort)
        .skip(skip)
        .limit(limit),
      Commission.countDocuments(filter),
    ]);
    return paginatedResponse(commissions, total, page, limit);
  }

  _mapToFrontendRule(rule) {
    const map = {
      _id: rule._id,
      name: rule.name,
      commissionType: rule.type,
      percentage: rule.value,
      agentType: rule.agentType,
      status: rule.isActive ? "active" : "inactive",
      description: rule.description,
      createdAt: rule.createdAt,
      updatedAt: rule.updatedAt,
    };
    return map;
  }

  _mapToBackendRule(data) {
    const map = {};
    if (data.name !== undefined) map.name = data.name;
    if (data.commissionType) map.type = data.commissionType;
    if (data.percentage !== undefined && data.percentage !== "") map.value = data.percentage;
    if (data.agentType) map.agentType = data.agentType;
    if (data.status) map.isActive = data.status === "active";
    if (data.description !== undefined) map.description = data.description;
    return map;
  }

  async getAllCommissionRules(queryParams) {
    const { filter, skip, limit, sort, page } = applyPaginationAndFilter(
      {},
      queryParams,
    );
    const [rules, total] = await Promise.all([
      CommissionRule.find(filter).sort(sort).skip(skip).limit(limit),
      CommissionRule.countDocuments(filter),
    ]);
    const mappedRules = rules.map((rule) => this._mapToFrontendRule(rule));
    return paginatedResponse(mappedRules, total, page, limit);
  }

  async getCommissionStats() {
    const [total, pending, paid, cancelled, totalAmount, paidAmount] =
      await Promise.all([
        Commission.countDocuments({}),
        Commission.countDocuments({ status: "pending" }),
        Commission.countDocuments({ status: "paid" }),
        Commission.countDocuments({ status: "cancelled" }),
        Commission.aggregate([
          { $group: { _id: null, total: { $sum: "$amount" } } },
        ]),
        Commission.aggregate([
          { $match: { status: "paid" } },
          { $group: { _id: null, total: { $sum: "$amount" } } },
        ]),
      ]);
    return {
      totalCommissions: total,
      pending,
      paid,
      cancelled,
      totalAmount: totalAmount[0]?.total || 0,
      paidAmount: paidAmount[0]?.total || 0,
      pendingAmount: (totalAmount[0]?.total || 0) - (paidAmount[0]?.total || 0),
    };
  }

  async createCommissionRule(data) {
    const backendData = this._mapToBackendRule(data);
    return CommissionRule.create(backendData);
  }

  async updateCommissionRule(ruleId, data) {
    if (!mongoose.Types.ObjectId.isValid(ruleId)) {
      throw { message: "Invalid rule ID.", statusCode: 400 };
    }
    const backendData = this._mapToBackendRule(data);
    return CommissionRule.findByIdAndUpdate(
      ruleId,
      { $set: backendData },
      { new: true },
    );
  }

  async deleteCommissionRule(ruleId) {
    if (!mongoose.Types.ObjectId.isValid(ruleId)) {
      throw { message: "Invalid rule ID.", statusCode: 400 };
    }
    const rule = await CommissionRule.findByIdAndDelete(ruleId);
    if (!rule) throw { message: "Rule not found.", statusCode: 404 };
    return { message: "Commission rule deleted." };
  }

  async getCommissionRuleById(ruleId) {
    if (!mongoose.Types.ObjectId.isValid(ruleId)) {
      throw { message: "Invalid rule ID.", statusCode: 400 };
    }
    const rule = await CommissionRule.findById(ruleId);
    if (!rule) throw { message: "Commission rule not found.", statusCode: 404 };
    return this._mapToFrontendRule(rule);
  }

  async getCommissionById(commissionId) {
    if (!mongoose.Types.ObjectId.isValid(commissionId)) {
      throw { message: "Invalid commission ID.", statusCode: 400 };
    }
    const commission = await Commission.findById(commissionId)
      .populate("agentId", "name email")
      .populate({
        path: "studentId",
        populate: { path: "userId", select: "name email phone" }
      })
      .populate({
        path: "applicationId",
        populate: { path: "collegeId", select: "name logo" }
      })
      .populate("commissionRuleId");
    if (!commission)
      throw { message: "Commission not found.", statusCode: 404 };
    return commission;
  }

  async approveCommission(commissionId, approvedByUserId) {
    if (!mongoose.Types.ObjectId.isValid(commissionId)) {
      throw { message: "Invalid commission ID.", statusCode: 400 };
    }
    const commission = await Commission.findByIdAndUpdate(
      commissionId,
      {
        $set: {
          status: "approved",
          approvedBy: approvedByUserId,
          approvedAt: new Date(),
        },
      },
      { new: true },
    );
    if (!commission)
      throw { message: "Commission not found.", statusCode: 404 };
    emitGlobalDashboardUpdate("commission-updated", {
      commissionId,
      status: "approved",
    });
    return commission;
  }

  async rejectCommission(commissionId, reason) {
    if (!mongoose.Types.ObjectId.isValid(commissionId)) {
      throw { message: "Invalid commission ID.", statusCode: 400 };
    }
    const commission = await Commission.findByIdAndUpdate(
      commissionId,
      {
        $set: {
          status: "rejected",
          rejectionReason: reason,
        },
      },
      { new: true },
    );
    if (!commission)
      throw { message: "Commission not found.", statusCode: 404 };
    emitGlobalDashboardUpdate("commission-updated", {
      commissionId,
      status: "rejected",
    });
    return commission;
  }

  async payCommission(commissionId) {
    if (!mongoose.Types.ObjectId.isValid(commissionId)) {
      throw { message: "Invalid commission ID.", statusCode: 400 };
    }
    const commission = await Commission.findByIdAndUpdate(
      commissionId,
      {
        $set: {
          status: "paid",
          paidAt: new Date(),
        },
      },
      { new: true },
    );
    if (!commission)
      throw { message: "Commission not found.", statusCode: 404 };
    emitGlobalDashboardUpdate("commission-updated", {
      commissionId,
      status: "paid",
    });
    return commission;
  }

  // ════════════════════════════════════════════
  // SECTION: FINANCE — PAYOUTS
  // ════════════════════════════════════════════

  async getPayoutRequests(queryParams) {
    const baseQuery = {};
    if (queryParams.status) baseQuery.status = queryParams.status;
    if (queryParams.userId) baseQuery.userId = queryParams.userId;
    const { filter, skip, limit, sort, page } = applyPaginationAndFilter(
      baseQuery,
      queryParams,
    );
    const [payouts, total] = await Promise.all([
      Withdrawal.find(filter)
        .populate("userId", "name email")
        .sort(sort)
        .skip(skip)
        .limit(limit),
      Withdrawal.countDocuments(filter),
    ]);
    return paginatedResponse(payouts, total, page, limit);
  }

  async getPayoutStats() {
    const [
      total,
      pending,
      approved,
      rejected,
      processed,
      totalAmount,
      processedAmount,
    ] = await Promise.all([
      Withdrawal.countDocuments({}),
      Withdrawal.countDocuments({ status: "pending" }),
      Withdrawal.countDocuments({ status: "approved" }),
      Withdrawal.countDocuments({ status: "rejected" }),
      Withdrawal.countDocuments({ status: "processed" }),
      Withdrawal.aggregate([
        { $group: { _id: null, total: { $sum: "$amount" } } },
      ]),
      Withdrawal.aggregate([
        { $match: { status: "processed" } },
        { $group: { _id: null, total: { $sum: "$amount" } } },
      ]),
    ]);
    return {
      totalRequests: total,
      pending,
      approved,
      rejected,
      processed,
      totalAmount: totalAmount[0]?.total || 0,
      processedAmount: processedAmount[0]?.total || 0,
      pendingAmount:
        (totalAmount[0]?.total || 0) - (processedAmount[0]?.total || 0),
    };
  }

  async getPayoutRequestById(payoutId) {
    if (!mongoose.Types.ObjectId.isValid(payoutId)) {
      throw { message: "Invalid payout ID.", statusCode: 400 };
    }
    const payout = await Withdrawal.findById(payoutId).populate(
      "userId",
      "name email",
    );
    if (!payout)
      throw { message: "Payout request not found.", statusCode: 404 };
    return payout;
  }

  async approvePayoutRequest(payoutId) {
    if (!mongoose.Types.ObjectId.isValid(payoutId)) {
      throw { message: "Invalid payout ID.", statusCode: 400 };
    }
    const payout = await Withdrawal.findByIdAndUpdate(
      payoutId,
      { status: "approved" },
      { new: true },
    );
    if (!payout) throw { message: "Payout not found.", statusCode: 404 };
    const { emitToUser } = require("../../socket/socket");
    if (payout.userId)
      emitToUser(payout.userId, "payout_approved", { amount: payout.amount });
    return payout;
  }

  async rejectPayoutRequest(payoutId, reason) {
    if (!mongoose.Types.ObjectId.isValid(payoutId)) {
      throw { message: "Invalid payout ID.", statusCode: 400 };
    }
    const payout = await Withdrawal.findByIdAndUpdate(
      payoutId,
      { status: "rejected", rejectionReason: reason },
      { new: true },
    );
    if (!payout) throw { message: "Payout not found.", statusCode: 404 };
    return { message: "Payout request rejected.", payout };
  }

  async processWithdrawalPayout(payoutId) {
    if (!mongoose.Types.ObjectId.isValid(payoutId)) {
      throw { message: "Invalid payout ID.", statusCode: 400 };
    }
    const payout = await Withdrawal.findByIdAndUpdate(
      payoutId,
      { status: "processed", processedAt: new Date() },
      { new: true },
    );
    if (!payout) throw { message: "Payout not found.", statusCode: 404 };
    return { message: "Payout processed successfully.", payout };
  }

  // ════════════════════════════════════════════
  // SECTION: FINANCE — TRANSACTIONS
  // ════════════════════════════════════════════

  async getAllTransactions(queryParams) {
    const baseQuery = { isDeleted: false };
    if (queryParams.type) baseQuery.type = queryParams.type;
    if (queryParams.status) baseQuery.status = queryParams.status;
    if (queryParams.startDate || queryParams.endDate) {
      baseQuery.createdAt = {};
      if (queryParams.startDate)
        baseQuery.createdAt.$gte = new Date(queryParams.startDate);
      if (queryParams.endDate)
        baseQuery.createdAt.$lte = new Date(queryParams.endDate);
    }
    const { filter, skip, limit, sort, page } = applyPaginationAndFilter(
      baseQuery,
      queryParams,
    );
    const [transactions, total] = await Promise.all([
      Transaction.find(filter)
        .populate("userId", "name email role phone")
        .sort(sort)
        .skip(skip)
        .limit(limit),
      Transaction.countDocuments(filter),
    ]);

    const res = paginatedResponse(transactions, total, page, limit);

    // Calculate summary statistics
    if (page === 1) {
      const stats = await Transaction.aggregate([
        { $match: { isDeleted: false, status: "success" } },
        { $group: { _id: "$type", count: { $sum: 1 }, amount: { $sum: "$amount" } } }
      ]);
      const sMap = {};
      stats.forEach((s) => {
        sMap[s._id] = s.amount;
      });
      const totalCredits = sMap.credit || 0;
      const totalDebits = sMap.debit || 0;
      const totalCount = await Transaction.countDocuments({ isDeleted: false });
      res.summary = {
        totalCredits,
        totalDebits,
        netFlow: totalCredits - totalDebits,
        totalCount
      };
    } else {
      res.summary = {
        totalCredits: 0,
        totalDebits: 0,
        netFlow: 0,
        totalCount: 0
      };
    }

    return res;
  }

  async getTransactionById(transactionId) {
    if (!mongoose.Types.ObjectId.isValid(transactionId)) {
      throw { message: "Invalid transaction ID.", statusCode: 400 };
    }
    const tx = await Transaction.findById(transactionId);
    if (!tx) throw { message: "Transaction not found.", statusCode: 404 };
    return tx;
  }

  async exportTransactions(queryParams) {
    const result = await this.getAllTransactions({
      ...queryParams,
      limit: 10000,
      page: 1,
    });
    const headers = [
      "_id",
      "Type",
      "Amount",
      "Status",
      "Description",
      "Created At",
    ];
    const rows = result.data.map((t) => ({
      _id: t._id,
      Type: t.type || "N/A",
      Amount: t.amount || 0,
      Status: t.status || "N/A",
      Description: t.description || "N/A",
      "Created At": t.createdAt
        ? new Date(t.createdAt).toISOString().substring(0, 10)
        : "N/A",
    }));
    return generateCsv(rows, headers);
  }

  // ════════════════════════════════════════════
  // SECTION: FINANCE — REVENUE
  // ════════════════════════════════════════════

  async trackRevenue(queryParams) {
    const baseQuery = { status: "success", type: "credit" };
    if (queryParams.startDate || queryParams.endDate) {
      baseQuery.createdAt = {};
      if (queryParams.startDate)
        baseQuery.createdAt.$gte = new Date(queryParams.startDate);
      if (queryParams.endDate)
        baseQuery.createdAt.$lte = new Date(queryParams.endDate);
    }
    const [totalRevenue, monthlyRevenue, paymentCount] = await Promise.all([
      Transaction.aggregate([
        { $match: baseQuery },
        { $group: { _id: null, total: { $sum: "$amount" } } },
      ]),
      Transaction.aggregate([
        { $match: baseQuery },
        {
          $group: {
            _id: { $dateToString: { format: "%Y-%m", date: "$createdAt" } },
            revenue: { $sum: "$amount" },
          },
        },
        { $sort: { _id: 1 } },
      ]),
      Transaction.countDocuments(baseQuery),
    ]);
    return {
      summary: {
        totalRevenue: totalRevenue[0]?.total || 0,
        transactionCount: paymentCount,
        averageTransaction:
          paymentCount > 0
            ? Math.round((totalRevenue[0]?.total || 0) / paymentCount)
            : 0,
      },
      monthlyRevenue,
    };
  }

  // ════════════════════════════════════════════
  // SECTION: ROLES & PERMISSIONS
  // ════════════════════════════════════════════

  async getAllRoles() {
    const roleCount = await Role.estimatedDocumentCount();
    if (roleCount === 0) await this._seedDefaultRoles();
    return Role.find({ isActive: true }).sort({ name: 1 });
  }

  async _seedDefaultRoles() {
    const defaults = [
      {
        name: "SUPER_ADMIN",
        value: "super_admin",
        permissions: ["*"],
        isSystem: true,
      },
      { name: "ADMIN", value: "admin", permissions: ["*"], isSystem: true },
      {
        name: "STUDENT",
        value: "student",
        permissions: ["students.read", "applications.read", "colleges.read"],
        isSystem: true,
      },
      {
        name: "COLLEGE",
        value: "college",
        permissions: [
          "colleges.read",
          "colleges.update",
          "applications.read",
          "applications.update",
        ],
        isSystem: true,
      },
      {
        name: "COUNSELOR",
        value: "counselor",
        permissions: [
          "students.read",
          "students.update",
          "leads.read",
          "leads.update",
          "applications.read",
        ],
        isSystem: true,
      },
      {
        name: "AGENT",
        value: "agent",
        permissions: [
          "leads.read",
          "leads.create",
          "colleges.read",
          "commissions.read",
        ],
        isSystem: true,
      },
      {
        name: "FINANCE",
        value: "finance",
        permissions: [
          "payments.read",
          "payments.update",
          "invoices.read",
          "invoices.create",
          "commissions.read",
          "withdrawals.read",
          "withdrawals.update",
        ],
        isSystem: true,
      },
    ];
    for (const r of defaults) {
      await Role.findOneAndUpdate(
        { value: r.value },
        { $setOnInsert: r },
        { upsert: true },
      );
    }
  }

  async getRoleByValue(value) {
    const role = await Role.findOne({ value });
    if (!role) throw { message: "Role not found.", statusCode: 404 };
    return role;
  }

  async createRole(roleData) {
    const value = roleData.name.toLowerCase().replace(/ +/g, "_");
    const exists = await Role.findOne({ value });
    if (exists) throw { message: "Role already exists.", statusCode: 409 };
    return Role.create({
      name: roleData.name.toUpperCase(),
      value,
      permissions: roleData.permissions || [],
      description: roleData.description,
      isSystem: false,
    });
  }

  async updateRole(value, updateData, updatedBy) {
    const allowed = ["name", "description", "permissions", "isActive"];
    const updates = {};
    allowed.forEach((f) => {
      if (updateData[f] !== undefined) updates[f] = updateData[f];
    });

    const role = await Role.findOneAndUpdate(
      { value },
      { $set: updates },
      { new: true },
    );
    if (!role) throw { message: "Role not found.", statusCode: 404 };
    return role;
  }

  async deleteRole(value, userId) {
    const role = await Role.findOne({ value });
    if (!role) throw { message: "Role not found.", statusCode: 404 };
    if (role.isSystem)
      throw { message: "Cannot delete system role.", statusCode: 400 };

    await Role.deleteOne({ value });
    await this.logActivity(userId, AUDIT_ACTIONS.DELETED, AUDIT_TYPES.ROLES, {
      roleValue: value,
    });
    return { message: "Role deleted." };
  }

  async getPermissionsList() {
    return [
      {
        name: "Users Read",
        value: "users_read",
        category: "users",
        description: "Can view user list and details",
      },
      {
        name: "Users Write",
        value: "users_write",
        category: "users",
        description: "Can create, update, and delete users",
      },
      {
        name: "Users Delete",
        value: "users_delete",
        category: "users",
        description: "Can delete users",
      },
      {
        name: "Users Export",
        value: "users_export",
        category: "users",
        description: "Can export user data",
      },
      {
        name: "Users Stats",
        value: "users_stats",
        category: "users",
        description: "Can view user statistics",
      },
      {
        name: "Colleges Read",
        value: "colleges_read",
        category: "colleges",
        description: "Can view college list and details",
      },
      {
        name: "Colleges Write",
        value: "colleges_write",
        category: "colleges",
        description: "Can create, update, and delete colleges",
      },
      {
        name: "Colleges Stats",
        value: "colleges_stats",
        category: "colleges",
        description: "Can view college statistics",
      },
      {
        name: "Students Read",
        value: "students_read",
        category: "students",
        description: "Can view student list and details",
      },
      {
        name: "Students Write",
        value: "students_write",
        category: "students",
        description: "Can create, update, and delete students",
      },
      {
        name: "Students Export",
        value: "students_export",
        category: "students",
        description: "Can export student data",
      },
      {
        name: "Agents Read",
        value: "agents_read",
        category: "agents",
        description: "Can view agent list and details",
      },
      {
        name: "Agents Write",
        value: "agents_write",
        category: "agents",
        description: "Can create, update, and delete agents",
      },
      {
        name: "Agents Verify",
        value: "agents_verify",
        category: "agents",
        description: "Can verify agent KYC",
      },
      {
        name: "Applications Read",
        value: "applications_read",
        category: "applications",
        description: "Can view applications",
      },
      {
        name: "Applications Write",
        value: "applications_write",
        category: "applications",
        description: "Can create, update applications",
      },
      {
        name: "Applications Status",
        value: "applications_status",
        category: "applications",
        description: "Can update application status",
      },
      {
        name: "Leads Read",
        value: "leads_read",
        category: "leads",
        description: "Can view leads",
      },
      {
        name: "Leads Write",
        value: "leads_write",
        category: "leads",
        description: "Can create, update leads",
      },
      {
        name: "Leads Assign",
        value: "leads_assign",
        category: "leads",
        description: "Can assign leads to counselors",
      },
      {
        name: "Leads Export",
        value: "leads_export",
        category: "leads",
        description: "Can export lead data",
      },
      {
        name: "Payments Read",
        value: "payments_read",
        category: "finance",
        description: "Can view payments",
      },
      {
        name: "Payments Write",
        value: "payments_write",
        category: "finance",
        description: "Can create, update payments",
      },
      {
        name: "Invoices Read",
        value: "invoices_read",
        category: "finance",
        description: "Can view invoices",
      },
      {
        name: "Invoices Write",
        value: "invoices_write",
        category: "finance",
        description: "Can create, update invoices",
      },
      {
        name: "Refunds Write",
        value: "refunds_write",
        category: "finance",
        description: "Can process refunds",
      },
      {
        name: "Blogs Read",
        value: "blogs_read",
        category: "cms",
        description: "Can view blogs",
      },
      {
        name: "Blogs Write",
        value: "blogs_write",
        category: "cms",
        description: "Can create, update blogs",
      },
      {
        name: "Blogs Publish",
        value: "blogs_publish",
        category: "cms",
        description: "Can publish/unpublish blogs",
      },
      {
        name: "Pages Read",
        value: "pages_read",
        category: "cms",
        description: "Can view pages",
      },
      {
        name: "Pages Write",
        value: "pages_write",
        category: "cms",
        description: "Can create, update pages",
      },
      {
        name: "Reports Read",
        value: "reports_read",
        category: "reports",
        description: "Can view reports",
      },
      {
        name: "Reports Export",
        value: "reports_export",
        category: "reports",
        description: "Can export reports",
      },
      {
        name: "KYC Verify",
        value: "kyc_verify",
        category: "verification",
        description: "Can verify KYC documents",
      },
      {
        name: "Documents Verify",
        value: "documents_verify",
        category: "verification",
        description: "Can verify documents",
      },
      {
        name: "Fraud Detect",
        value: "fraud_detect",
        category: "verification",
        description: "Can run fraud detection",
      },
      {
        name: "Settings Read",
        value: "settings_read",
        category: "system",
        description: "Can view system settings",
      },
      {
        name: "Settings Write",
        value: "settings_write",
        category: "system",
        description: "Can update system settings",
      },
      {
        name: "Roles Manage",
        value: "roles_manage",
        category: "system",
        description: "Can manage roles and permissions",
      },
    ];
  }

  async assignPermissionsToRole(value, permissions, updatedBy) {
    if (permissions.includes("*") && permissions.length > 1) {
      throw { message: "Wildcard permission must be alone.", statusCode: 400 };
    }

    const role = await Role.findOneAndUpdate(
      { value },
      { $set: { permissions } },
      { new: true },
    );
    if (!role) throw { message: "Role not found.", statusCode: 404 };

    await this.logActivity(
      updatedBy,
      AUDIT_ACTIONS.UPDATED,
      AUDIT_TYPES.ROLES,
      { roleValue: value, permissions },
    );
    return role;
  }

  // ════════════════════════════════════════════
  // SECTION: REPORTS + AI
  // ════════════════════════════════════════════

  // ─────────────────────────────
  // ■■■ OVERVIEW REPORT ■■■
  // ─────────────────────────────

  async getReportsOverview(queryParams) {
    const now = new Date();
    const currentStart = queryParams.startDate
      ? new Date(queryParams.startDate)
      : new Date(now.getFullYear(), now.getMonth(), 1);
    const currentEnd = queryParams.endDate
      ? new Date(queryParams.endDate)
      : now;

    const periodDuration = currentEnd - currentStart;
    const previousEnd = new Date(currentStart);
    const previousStart = new Date(previousEnd - periodDuration);

    const [
      currentStudents,
      previousStudents,
      currentRevenue,
      previousRevenue,
      currentApplications,
      previousApplications,
      currentAgents,
      previousAgents,
    ] = await Promise.all([
      Student.countDocuments({
        createdAt: { $gte: currentStart, $lte: currentEnd },
      }),
      Student.countDocuments({
        createdAt: { $gte: previousStart, $lte: previousEnd },
      }),
      Transaction.aggregate([
        {
          $match: {
            createdAt: { $gte: currentStart, $lte: currentEnd },
            status: "success",
          },
        },
        { $group: { _id: null, total: { $sum: "$amount" } } },
      ]),
      Transaction.aggregate([
        {
          $match: {
            createdAt: { $gte: previousStart, $lte: previousEnd },
            status: "success",
          },
        },
        { $group: { _id: null, total: { $sum: "$amount" } } },
      ]),
      Application.countDocuments({
        createdAt: { $gte: currentStart, $lte: currentEnd },
      }),
      Application.countDocuments({
        createdAt: { $gte: previousStart, $lte: previousEnd },
      }),
      User.countDocuments({ role: ROLES.AGENT, isActive: true }),
      User.countDocuments({
        role: ROLES.AGENT,
        isActive: true,
        createdAt: { $lt: currentStart },
      }),
    ]);

    const revenueValue = currentRevenue[0]?.total || 0;
    const revenuePrev = previousRevenue[0]?.total || 0;
    const revenueChange =
      revenuePrev > 0
        ? (((revenueValue - revenuePrev) / revenuePrev) * 100).toFixed(2)
        : 0;

    const [leads, applications, admits, revenueThisMonthAgg, payoutPendingAgg, activeCounselors, revenueChart] = await Promise.all([
      Lead.countDocuments({
        createdAt: { $gte: currentStart, $lte: currentEnd },
      }),
      Application.countDocuments({
        createdAt: { $gte: currentStart, $lte: currentEnd },
      }),
      Application.countDocuments({
        status: "approved",
        createdAt: { $gte: currentStart, $lte: currentEnd },
      }),
      Transaction.aggregate([
        { $match: { createdAt: { $gte: new Date(now.getFullYear(), now.getMonth(), 1) }, status: "success" } },
        { $group: { _id: null, total: { $sum: "$amount" } } }
      ]),
      Withdrawal.aggregate([
        { $match: { status: "pending", isDeleted: false } },
        { $group: { _id: null, total: { $sum: "$amount" } } }
      ]),
      User.countDocuments({ role: ROLES.COUNSELOR, isActive: true, isDeleted: false }),
      Transaction.aggregate([
        {
          $match: {
            createdAt: { $gte: currentStart, $lte: currentEnd },
            status: "success",
          },
        },
        {
          $group: {
            _id: { $dateToString: { format: "%Y-%m", date: "$createdAt" } },
            revenue: { $sum: "$amount" },
          },
        },
        { $sort: { _id: 1 } },
      ]),
    ]);

    return {
      metrics: {
        totalStudents: {
          value: currentStudents,
          change:
            previousStudents > 0
              ? (
                ((currentStudents - previousStudents) / previousStudents) *
                100
              ).toFixed(2)
              : 0,
        },
        totalRevenue: { value: revenueValue, change: revenueChange },
        conversionRate: {
          value:
            applications > 0 ? ((admits / applications) * 100).toFixed(2) : 0,
          change: 0,
        },
        activeAgents: {
          value: currentAgents,
          change:
            previousAgents > 0
              ? (
                ((currentAgents - previousAgents) / previousAgents) *
                100
              ).toFixed(2)
              : 0,
        },
        newStudents: currentStudents,
        revenueThisMonth: revenueThisMonthAgg[0]?.total || 0,
        activeCounselors,
        payoutPending: payoutPendingAgg[0]?.total || 0,
      },
      charts: {
        revenueOverview: revenueChart,
        conversionFunnel: { leads, applications, admissions: admits },
      },
    };
  }

  async exportOverviewReport(queryParams) {
    const result = await this.getReportsOverview(queryParams);
    const data = result.metrics;
    const headers = ["Metric", "Value", "Change %"];
    const rows = [
      {
        Metric: "Total Students",
        Value: data.totalStudents.value,
        "Change %": data.totalStudents.change,
      },
      {
        Metric: "Total Revenue",
        Value: data.totalRevenue.value,
        "Change %": data.totalRevenue.change,
      },
      {
        Metric: "Conversion Rate",
        Value: data.conversionRate.value,
        "Change %": data.conversionRate.change,
      },
      {
        Metric: "Active Agents",
        Value: data.activeAgents.value,
        "Change %": data.activeAgents.change,
      },
    ];
    return generateCsv(rows, headers);
  }

  // ─────────────────────────────
  // ■■■ STUDENT REPORTS ■■■
  // ─────────────────────────────

  async getReportsStudents(queryParams) {
    const baseQuery = {};
    if (queryParams.course) baseQuery["course"] = queryParams.course;
    if (
      queryParams.collegeId &&
      mongoose.Types.ObjectId.isValid(queryParams.collegeId)
    )
      baseQuery["collegeId"] = queryParams.collegeId;

    const { filter, skip, limit, sort, page } = applyPaginationAndFilter(
      baseQuery,
      queryParams,
    );
    const [students, total] = await Promise.all([
      Application.find(filter)
        .populate({
          path: "studentId",
          populate: { path: "userId", select: "name email" },
        })
        .populate("collegeId", "name")
        .sort(sort)
        .skip(skip)
        .limit(limit),
      Application.countDocuments(filter),
    ]);

    const response = paginatedResponse(students, total, page, limit);
    if (page === 1) {
      const [totalApps, activeEnroll] = await Promise.all([
        Application.countDocuments({}),
        Application.countDocuments({ status: "enrolled" }),
      ]);
      response.summary = {
        totalStudents: await Student.countDocuments({
          isDeleted: { $ne: true },
        }),
        activeEnrollments: activeEnroll,
        applicationCount: totalApps,
      };
    }
    return response;
  }

  async generateStudentReport(adminId, payload) {
    await AuditLog.create({
      userId: adminId,
      action: AUDIT_ACTIONS.GENERATED,
      type: AUDIT_TYPES.REPORTS,
      metadata: payload,
    });
    return { jobId: "job_" + Date.now(), status: "processing" };
  }

  async exportStudentReports(queryParams) {
    const result = await this.getReportsStudents({
      ...queryParams,
      limit: 10000,
      page: 1,
    });
    const headers = ["Student", "Email", "College", "Course", "Status", "Date"];
    const rows = result.data.map((a) => ({
      Student: a.studentId?.userId?.name || "N/A",
      Email: a.studentId?.userId?.email || "N/A",
      College: a.collegeId?.name || "N/A",
      Course: a.course || "N/A",
      Status: a.status || "N/A",
      Date: a.createdAt
        ? new Date(a.createdAt).toISOString().substring(0, 10)
        : "N/A",
    }));
    return generateCsv(rows, headers);
  }

  // ─────────────────────────────
  // ■■■ REVENUE REPORTS ■■■
  // ─────────────────────────────

  async getReportsRevenue(queryParams) {
    const baseQuery = { status: "success", type: "credit" };
    if (queryParams.startDate || queryParams.endDate) {
      baseQuery.createdAt = {};
      if (queryParams.startDate)
        baseQuery.createdAt.$gte = new Date(queryParams.startDate);
      if (queryParams.endDate)
        baseQuery.createdAt.$lte = new Date(queryParams.endDate);
    }

    const { filter, skip, limit, sort, page } = applyPaginationAndFilter(
      baseQuery,
      queryParams,
    );
    const [transactions, total] = await Promise.all([
      Transaction.find(filter).sort(sort).skip(skip).limit(limit),
      Transaction.countDocuments(filter),
    ]);

    const [revenueResult, expenseResult] = await Promise.all([
      Transaction.aggregate([
        { $match: { status: "success", type: "credit" } },
        { $group: { _id: null, total: { $sum: "$amount" } } },
      ]),
      Transaction.aggregate([
        {
          $match: {
            status: "success",
            type: { $in: ["debit", "commission", "refund"] },
          },
        },
        { $group: { _id: null, total: { $sum: "$amount" } } },
      ]),
    ]);

    const totalRevenue = revenueResult[0]?.total || 0;
    const totalExpenses = expenseResult[0]?.total || 0;

    return {
      data: transactions,
      summary: {
        totalRevenue,
        totalExpenses,
        totalProfit: totalRevenue - totalExpenses,
      },
    };
  }

  async generateRevenueReport(adminId, payload) {
    await AuditLog.create({
      userId: adminId,
      action: AUDIT_ACTIONS.GENERATED,
      type: AUDIT_TYPES.REPORTS,
      metadata: payload,
    });
    return { jobId: "job_" + Date.now(), status: "processing" };
  }

  async exportRevenueReports(queryParams) {
    const result = await this.getReportsRevenue(queryParams);
    const headers = ["ID", "Amount", "Type", "Date"];
    const rows = result.data.map((t) => ({
      ID: t._id,
      Amount: t.amount || 0,
      Type: t.type || "N/A",
      Date: t.createdAt
        ? new Date(t.createdAt).toISOString().substring(0, 10)
        : "N/A",
    }));
    return generateCsv(rows, headers);
  }

  // ─────────────────────────────
  // ■■■ AGENT PERFORMANCE ■■■
  // ─────────────────────────────

  async getReportsAgents(queryParams) {
    const baseQuery = { role: ROLES.AGENT, isDeleted: false };
    if (queryParams.region) baseQuery.region = queryParams.region;

    const { filter, skip, limit, sort, page } = applyPaginationAndFilter(
      baseQuery,
      queryParams,
    );
    const [agents, total] = await Promise.all([
      User.find(filter)
        .select("name email region isActive")
        .sort(sort)
        .skip(skip)
        .limit(limit),
      User.countDocuments(filter),
    ]);

    const [activeAgents, topPerformersAgg] = await Promise.all([
      User.countDocuments({
        role: ROLES.AGENT,
        isDeleted: false,
        isActive: true,
      }),
      Lead.aggregate([
        { $group: { _id: "$assignedTo", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 5 },
      ]),
    ]);

    // Optimize calculations: avoid N+1 queries by fetching stats in batch
    const agentIds = agents.map((a) => a._id);
    const [studentCounts, commissions, referredStudents] = await Promise.all([
      Student.aggregate([
        { $match: { referredBy: { $in: agentIds }, isDeleted: false } },
        { $group: { _id: "$referredBy", count: { $sum: 1 } } },
      ]),
      Commission.aggregate([
        { $match: { agentId: { $in: agentIds }, status: { $in: ["approved", "paid"] } } },
        { $group: { _id: "$agentId", total: { $sum: "$amount" } } },
      ]),
      Student.find({ referredBy: { $in: agentIds }, isDeleted: false }).select("userId referredBy"),
    ]);

    const studentCountsMap = studentCounts.reduce((acc, curr) => {
      acc[curr._id.toString()] = curr.count;
      return acc;
    }, {});

    const commissionsMap = commissions.reduce((acc, curr) => {
      acc[curr._id.toString()] = curr.total;
      return acc;
    }, {});

    const studentToAgentMap = {};
    const allStudentUserIds = [];
    referredStudents.forEach((s) => {
      if (s.userId && s.referredBy) {
        studentToAgentMap[s.userId.toString()] = s.referredBy.toString();
        allStudentUserIds.push(s.userId);
      }
    });

    const revenueMap = {};
    agentIds.forEach((id) => {
      revenueMap[id.toString()] = 0;
    });

    if (allStudentUserIds.length > 0) {
      const payments = await Payment.aggregate([
        { $match: { userId: { $in: allStudentUserIds }, status: "success", isDeleted: false } },
        { $group: { _id: "$userId", total: { $sum: "$amount" } } },
      ]);
      payments.forEach((p) => {
        const agentIdStr = studentToAgentMap[p._id.toString()];
        if (agentIdStr) {
          revenueMap[agentIdStr] = (revenueMap[agentIdStr] || 0) + p.total;
        }
      });
    }

    const agentsWithStats = agents.map((a) => {
      const agentIdStr = a._id.toString();
      return {
        _id: a._id,
        name: a.name || "N/A",
        email: a.email || "N/A",
        region: a.region || "N/A",
        isActive: a.isActive,
        studentsCount: studentCountsMap[agentIdStr] || 0,
        commission: commissionsMap[agentIdStr] || 0,
        revenue: revenueMap[agentIdStr] || 0,
      };
    });

    return {
      data: agentsWithStats,
      summary: {
        totalAgents: total,
        activeAgents,
        topPerformers: topPerformersAgg.length,
      },
    };
  }

  async generateAgentReport(adminId, payload) {
    await AuditLog.create({
      userId: adminId,
      action: AUDIT_ACTIONS.GENERATED,
      type: AUDIT_TYPES.REPORTS,
      metadata: payload,
    });
    return { jobId: "job_" + Date.now(), status: "processing" };
  }

  async exportAgentReports(queryParams) {
    const result = await this.getReportsAgents({
      ...queryParams,
      limit: 10000,
      page: 1,
    });
    const headers = ["Agent", "Email", "Region", "Status", "Students", "Revenue", "Commission"];
    const rows = result.data.map((a) => ({
      Agent: a.name || "N/A",
      Email: a.email || "N/A",
      Region: a.region || "N/A",
      Status: a.isActive ? "Active" : "Inactive",
      Students: a.studentsCount || 0,
      Revenue: a.revenue || 0,
      Commission: a.commission || 0,
    }));
    return generateCsv(rows, headers);
  }

  // ─────────────────────────────
  // ■■■ COUNSELOR PERFORMANCE ■■■
  // ─────────────────────────────

  async getCounselorPerformanceReports(queryParams) {
    const counselors = await User.find({
      role: ROLES.COUNSELOR,
      isDeleted: false,
    }).select("name email region isActive");
    const reports = await Promise.all(
      counselors.map(async (c) => {
        const [studentsCount, leadsCount] = await Promise.all([
          Student.countDocuments({ assignedCounselorId: c._id, isDeleted: false }),
          Lead.countDocuments({ assignedTo: c._id }),
        ]);
        return {
          _id: c._id,
          name: c.name || "N/A",
          email: c.email || "N/A",
          region: c.region || "N/A",
          isActive: c.isActive,
          status: c.isActive ? "active" : "inactive",
          studentsAssigned: studentsCount,
          leads: leadsCount,
        };
      }),
    );
    return { data: reports };
  }

  async exportCounselorReports(queryParams) {
    const result = await this.getCounselorPerformanceReports(queryParams);
    const reports = result.data || [];
    const headers = [
      "Counselor Name",
      "Email",
      "Region",
      "Status",
      "Students Assigned",
      "Leads Handled",
    ];
    const rows = reports.map((r) => ({
      "Counselor Name": r.name || "N/A",
      Email: r.email || "N/A",
      Region: r.region || "N/A",
      Status: r.status || "N/A",
      "Students Assigned": r.studentsAssigned || 0,
      "Leads Handled": r.leads || 0,
    }));
    return generateCsv(rows, headers);
  }

  // ─────────────────────────────
  // ■■■ ADS PERFORMANCE ■■■
  // ─────────────────────────────

  async getAdsPerformance(queryParams) {
    const baseQuery = { type: "ads" };
    if (queryParams.platform) baseQuery.platform = queryParams.platform;
    if (queryParams.search) {
      const regex = new RegExp(queryParams.search, "i");
      baseQuery.$or = [{ name: regex }];
    }

    const { filter, skip, limit, sort, page } = applyPaginationAndFilter(
      baseQuery,
      queryParams,
    );
    const [ads, total] = await Promise.all([
      Campaign.find(filter).sort(sort).skip(skip).limit(limit),
      Campaign.countDocuments(filter),
    ]);

    const formatted = ads.map((a) => ({
      campaignId: a._id,
      adName: a.name,
      platform: a.platform,
      impressions: a.impressions || 0,
      clicks: a.clicks || 0,
      spend: a.spend || 0,
      CTR:
        a.impressions > 0
          ? (((a.clicks || 0) / a.impressions) * 100).toFixed(2)
          : 0,
      conversions: a.conversions || 0,
      status: a.status,
    }));

    const revenue = await Campaign.aggregate([
      { $match: { type: "ads" } },
      {
        $group: {
          _id: null,
          totalSpend: { $sum: "$spend" },
          totalImpressions: { $sum: "$impressions" },
          totalClicks: { $sum: "$clicks" },
          totalConversions: { $sum: "$conversions" },
        },
      },
    ]);

    const response = paginatedResponse(formatted, total, page, limit);
    response.summary = revenue[0] || {
      totalSpend: 0,
      totalImpressions: 0,
      totalClicks: 0,
      totalConversions: 0,
    };
    return response;
  }

  async exportAdsPerformance(queryParams) {
    const result = await this.getAdsPerformance({
      ...queryParams,
      limit: 10000,
      page: 1,
    });
    const headers = [
      "Ad Name",
      "Platform",
      "Impressions",
      "Clicks",
      "Spend",
      "CTR",
      "Conversions",
    ];
    const rows = result.data.map((a) => ({
      "Ad Name": a.adName || "N/A",
      Platform: a.platform || "N/A",
      Impressions: a.impressions || 0,
      Clicks: a.clicks || 0,
      Spend: a.spend || 0,
      CTR: a.CTR || 0,
      Conversions: a.conversions || 0,
    }));
    return generateCsv(rows, headers);
  }

  // ─────────────────────────────
  // ■■■ AI & PREDICTIVE ■■■
  // ─────────────────────────────

  async getRecommendationSettings() {
    const settings = await RecommendationSettings.getOrCreateSettings();
    return settings;
  }

  async updateRecommendationSettings(adminId, payload) {
    const total =
      (payload.academics || 0) +
      (payload.entrance || 0) +
      (payload.location || 0) +
      (payload.budget || 0);
    if (total !== 100)
      throw { message: "Weights must sum to 100", statusCode: 400 };
    
    const settings = await RecommendationSettings.findOneAndUpdate(
      {}, // Match any document (we only have one)
      { 
        ...payload, 
        updatedBy: adminId 
      },
      { 
        new: true, 
        upsert: true, 
        setDefaultsOnInsert: true 
      }
    );
    return settings;
  }

  async getRecommendations(queryParams) {
    const baseQuery = {};
    const { filter, skip, limit, sort, page } = applyPaginationAndFilter(
      baseQuery,
      queryParams,
    );
    return paginatedResponse([], 0, page, limit);
  }

  async getPredictiveAnalytics(queryParams) {
    return {
      summary: {
        overallPredictionAccuracy: 85,
        totalPredictionsRan: 0,
        trendAnalysis: "stable",
      },
      charts: { courseDemandTrends: [], admissionProbabilityDistribution: [] },
    };
  }

  async getTrendAnalysis(queryParams) {
    const groupBy = queryParams.groupBy || "monthly";
    const format =
      groupBy === "daily"
        ? "%Y-%m-%d"
        : groupBy === "weekly"
          ? "%Y-W%V"
          : "%Y-%m";
    const [leadData, appData, paymentData] = await Promise.all([
      Lead.aggregate([
        {
          $group: {
            _id: { $dateToString: { format, date: "$createdAt" } },
            count: { $sum: 1 },
          },
        },
      ]),
      Application.aggregate([
        {
          $group: {
            _id: { $dateToString: { format, date: "$createdAt" } },
            count: { $sum: 1 },
          },
        },
      ]),
      Transaction.aggregate([
        { $match: { status: "success" } },
        {
          $group: {
            _id: { $dateToString: { format, date: "$createdAt" } },
            revenue: { $sum: "$amount" },
          },
        },
      ]),
    ]);
    return { leads: leadData, applications: appData, payments: paymentData };
  }

  async getAIInsights(queryParams) {
    const stats = await this.getDashboardStats();
    const aiService = require("../../shared-services/ai.service");
    const insights = await aiService.generatePlatformInsights(stats);

    if (insights) {
      await Insight.create({
        type: "platform_overview",
        data: insights,
        generatedAt: new Date(),
        source: process.env.AI_PROVIDER || "fallback",
      });
    }

    const recent = await Insight.find({}).sort({ generatedAt: -1 }).limit(20);
    return { insights: recent, generatedAt: new Date() };
  }

  // ════════════════════════════════════════════
  // SECTION: SETTINGS + CMS + SUPPORT + VERIFICATION
  // ════════════════════════════════════════════

  // ─────────────────────────────
  // ■■■ SETTINGS ■■■
  // ─────────────────────────────

  async getGeneralSettings() {
    let settings = await GeneralSettings.findOne({ key: "general" });
    if (!settings) {
      settings = await GeneralSettings.create({
        key: "general",
        platformName: "CollegeLauncher",
      });
    }
    return settings;
  }
  async updateGeneralSettings(data, fileUrl = null) {
    const allowed = [
      "platformName",
      "tagline",
      "logo",
      "favicon",
      "supportEmail",
      "supportPhone",
      "address",
      "timezone",
      "language",
      "currency",
      "heroTopAdImg",
      "heroTopAdUrl",
      "homeHorizontalAdImg",
      "homeHorizontalAdUrl",
      "homeHorizontalAdImg2",
      "homeHorizontalAdUrl2",
      "homeSidebarAdImg",
      "homeSidebarAdUrl",
      "collegeHorizontalAdImg",
      "collegeHorizontalAdUrl",
      "collegeSidebarAdImg",
      "collegeSidebarAdUrl",
    ];
    const updates = {};
    allowed.forEach((f) => {
      if (data[f] !== undefined) updates[f] = data[f];
    });
    if (fileUrl) updates.logo = fileUrl;

    const settings = await GeneralSettings.findOneAndUpdate(
      { key: "general" },
      { $set: updates },
      { new: true, upsert: true },
    );
    return settings;
  }

  async getPaymentGatewaySettings() {
    let settings = await PaymentGatewaySettings.findOne({
      key: "payment-gateway",
    });
    if (!settings) {
      settings = await PaymentGatewaySettings.create({
        key: "payment-gateway",
      });
    }
    const masked = settings.toObject();
    if (masked.razorpayKeySecret) masked.razorpayKeySecret = "****";
    return masked;
  }

  async updatePaymentGatewaySettings(data) {
    const allowed = [
      "razorpayKeyId",
      "razorpayKeySecret",
      "isActive",
      "testMode",
      "defaultGateway",
    ];
    const updates = {};
    allowed.forEach((f) => {
      if (data[f] !== undefined) updates[f] = data[f];
    });
    const settings = await PaymentGatewaySettings.findOneAndUpdate(
      { key: "payment-gateway" },
      { $set: updates },
      { new: true, upsert: true },
    );
    const masked = settings.toObject();
    if (masked.razorpayKeySecret) masked.razorpayKeySecret = "****";
    return masked;
  }

  async testPaymentGateway() {
    const settings = await this.getPaymentGatewaySettings();
    return {
      success: settings.isActive || false,
      message: settings.isActive ? "Gateway active" : "Gateway inactive",
    };
  }

  async getCommissionSettings() {
    let settings = await CommissionSettings.findOne({ key: "commission" });
    if (!settings) {
      settings = await CommissionSettings.create({ key: "commission" });
    }
    return settings;
  }

  async updateCommissionSettings(data) {
    const allowed = [
      "defaultPercentage",
      "minPayoutAmount",
      "maxPayoutAmount",
      "payoutFrequency",
      "payoutProcessingDays",
      "tdsEnabled",
      "tdsPercentage",
    ];
    const updates = {};
    allowed.forEach((f) => {
      if (data[f] !== undefined) updates[f] = data[f];
    });
    return CommissionSettings.findOneAndUpdate(
      { key: "commission" },
      { $set: updates },
      { new: true, upsert: true },
    );
  }

  async getPlatformSettings() {
    let settings = await PlatformSettings.findOne({ key: "platform" });
    if (!settings) {
      settings = await PlatformSettings.create({ key: "platform" });
    }
    return settings;
  }

  async updatePlatformSettings(data) {
    return PlatformSettings.findOneAndUpdate(
      { key: "platform" },
      { $set: data },
      { new: true, upsert: true },
    );
  }

  async getFeatureFlags() {
    const settings = await this.getPlatformSettings();
    return settings.features || [];
  }

  async updateFeatureFlags(data) {
    return PlatformSettings.findOneAndUpdate(
      { key: "platform" },
      { features: data },
      { new: true, upsert: true },
    );
  }

  async getSeoSettings() {
    let settings = await SeoSettings.findOne({ key: "seo" });
    if (!settings) {
      settings = await SeoSettings.create({ key: "seo" });
    }
    return settings;
  }

  async updateSeoSettings(data) {
    const allowed = [
      "googleAnalyticsId",
      "googleSearchConsole",
      "sitemapEnabled",
      "robotsTxt",
      "defaultMetaTitle",
      "defaultMetaDescription",
      "defaultMetaKeywords",
      "socialMediaImage",
    ];
    const updates = {};
    allowed.forEach((f) => {
      if (data[f] !== undefined) updates[f] = data[f];
    });
    return SeoSettings.findOneAndUpdate(
      { key: "seo" },
      { $set: updates },
      { new: true, upsert: true },
    );
  }

  async getCollegeFilters() {
    let settings = await CollegeFilterConfig.findOne({ key: "college_filters" });
    if (!settings) {
      settings = await CollegeFilterConfig.create({ key: "college_filters" });
    }
    return settings;
  }

  async updateCollegeFilters(data) {
    const allowed = [
      "studyModes",
      "studyModesHome",
      "streams",
      "courses",
      "specializations",
      "countries",
      "states",
      "stateDistricts",
      "feePresets",
      "feesHome",
      "exams",
      "instituteTypes",
      "accreditations"
    ];
    const updates = {};
    allowed.forEach((f) => {
      if (data[f] !== undefined) updates[f] = data[f];
    });
    return CollegeFilterConfig.findOneAndUpdate(
      { key: "college_filters" },
      { $set: updates },
      { new: true, upsert: true }
    );
  }

  async getNotificationSettings() {
    let settings = await NotificationSettings.findOne({ key: "notification" });
    if (!settings) {
      settings = await NotificationSettings.create({ key: "notification" });
    }
    return settings;
  }

  async updateNotificationSettings(data) {
    const allowed = [
      "emailEnabled",
      "smsEnabled",
      "inAppEnabled",
      "pushEnabled",
      "channels",
    ];
    const updates = {};
    allowed.forEach((f) => {
      if (data[f] !== undefined) updates[f] = data[f];
    });
    return NotificationSettings.findOneAndUpdate(
      { key: "notification" },
      { $set: updates },
      { new: true, upsert: true },
    );
  }

  // ─────────────────────────────
  // ■■■ CMS ■■■
  // ─────────────────────────────

  // ================= REVIEWS =================
  async getAllReviewsAdmin(queryParams) {
    const baseQuery = {};
    if (queryParams.status) baseQuery.status = queryParams.status;

    const { filter, skip, limit, sort, page } = applyPaginationAndFilter(
      baseQuery,
      queryParams
    );
    
    // Sort by newest first by default if no sort provided
    if (Object.keys(sort).length === 0) {
      sort.createdAt = -1;
    }

    const [reviews, total] = await Promise.all([
      Review.find(filter)
        .populate("studentId", "name email")
        .populate("collegeId", "name")
        .sort(sort)
        .skip(skip)
        .limit(limit),
      Review.countDocuments(filter),
    ]);
    return paginatedResponse(reviews, total, page, limit);
  }

  async updateReviewStatus(id, status) {
    const r = await Review.findByIdAndUpdate(id, { status }, { new: true });
    if (!r) throw new Error("Review not found");
    return r;
  }

  async deleteReviewAdmin(id) {
    const r = await Review.findByIdAndDelete(id);
    if (!r) throw new Error("Review not found");
    return r;
  }

  async getAllBlogs(queryParams) {
    const baseQuery = { isDeleted: false };
    if (queryParams.status) baseQuery.status = queryParams.status;
    if (queryParams.category) baseQuery.category = queryParams.category;
    if (queryParams.search) {
      const regex = new RegExp(queryParams.search, "i");
      baseQuery.$or = [{ title: regex }, { content: regex }];
    }

    const { filter, skip, limit, sort, page } = applyPaginationAndFilter(
      baseQuery,
      queryParams,
    );
    const [blogs, total] = await Promise.all([
      Blog.find(filter)
        .populate("author", "name")
        .sort(sort)
        .skip(skip)
        .limit(limit),
      Blog.countDocuments(filter),
    ]);
    return paginatedResponse(blogs, total, page, limit);
  }

  async createBlog(data, authorId) {
    return Blog.create({ ...data, author: authorId });
  }

  async getBlogById(id) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw { message: "Invalid blog ID.", statusCode: 400 };
    }
    return Blog.findOne({ _id: id, isDeleted: false }).populate(
      "author",
      "name",
    );
  }

  async updateBlog(id, data) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw { message: "Invalid blog ID.", statusCode: 400 };
    }
    return Blog.findOneAndUpdate(
      { _id: id, isDeleted: false },
      { $set: data },
      { new: true },
    );
  }

  async deleteBlog(id) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw { message: "Invalid blog ID.", statusCode: 400 };
    }
    return Blog.findByIdAndUpdate(id, { isDeleted: true }, { new: true });
  }

  // ─── EXAMS ───
  async getAllExams(queryParams) {
    const baseQuery = { isDeleted: false };
    if (queryParams.category && queryParams.category !== 'All') baseQuery.category = queryParams.category.toLowerCase();
    if (queryParams.examLevel && queryParams.examLevel !== 'All') baseQuery.examLevel = queryParams.examLevel;
    if (queryParams.search) {
      const regex = new RegExp(queryParams.search, "i");
      baseQuery.$or = [{ name: regex }, { fullName: regex }];
    }

    const { filter, skip, limit, sort, page } = applyPaginationAndFilter(
      baseQuery,
      queryParams,
    );
    const [exams, total] = await Promise.all([
      Exam.find(filter)
        .sort(sort)
        .skip(skip)
        .limit(limit),
      Exam.countDocuments(filter),
    ]);
    return paginatedResponse(exams, total, page, limit);
  }

  async createExam(data) {
    return Exam.create(data);
  }

  async getExamById(id) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw { message: "Invalid exam ID.", statusCode: 400 };
    }
    const exam = await Exam.findOne({ _id: id, isDeleted: false });
    if (!exam) {
      throw { message: "Exam not found.", statusCode: 404 };
    }
    return exam;
  }

  async updateExam(id, data) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw { message: "Invalid exam ID.", statusCode: 400 };
    }
    const exam = await Exam.findOneAndUpdate(
      { _id: id, isDeleted: false },
      { $set: data },
      { new: true }
    );
    if (!exam) {
      throw { message: "Exam not found.", statusCode: 404 };
    }
    return exam;
  }

  async deleteExam(id) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw { message: "Invalid exam ID.", statusCode: 400 };
    }
    const exam = await Exam.findOneAndUpdate(
      { _id: id },
      { $set: { isDeleted: true } },
      { new: true }
    );
    if (!exam) {
      throw { message: "Exam not found.", statusCode: 404 };
    }
    return exam;
  }

  async publishBlog(id, status) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw { message: "Invalid blog ID.", statusCode: 400 };
    }
    return Blog.findByIdAndUpdate(id, { status }, { new: true });
  }

  async exportBlogs(queryParams) {
    const result = await this.getAllBlogs({
      ...queryParams,
      limit: 10000,
      page: 1,
    });
    const headers = [
      "Title",
      "Slug",
      "Category",
      "Status",
      "Author",
      "Created At",
    ];
    const rows = result.data.map((b) => ({
      Title: b.title || "N/A",
      Slug: b.slug || "N/A",
      Category: b.category || "N/A",
      Status: b.status || "N/A",
      Author: b.author?.name || "N/A",
      "Created At": b.createdAt
        ? new Date(b.createdAt).toISOString().substring(0, 10)
        : "N/A",
    }));
    return generateCsv(rows, headers);
  }

  async importBlogs(blogsArray, authorId) {
    if (!Array.isArray(blogsArray)) {
      throw {
        message: "Import data must be an array of blogs.",
        statusCode: 400,
      };
    }
    const createdBlogs = [];
    for (const blogData of blogsArray) {
      if (!blogData.title || !blogData.content) continue;
      const slug =
        blogData.slug ||
        blogData.title
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/(^-|-$)+/g, "");
      let finalSlug = slug;
      let count = 1;
      while (await Blog.findOne({ slug: finalSlug })) {
        finalSlug = `${slug}-${count++}`;
      }
      const blog = await Blog.create({
        ...blogData,
        slug: finalSlug,
        author: authorId,
      });
      createdBlogs.push(blog);
    }
    return { importedCount: createdBlogs.length };
  }

  async getAllPages(queryParams) {
    const baseQuery = { isDeleted: false };
    if (queryParams.search) {
      const regex = new RegExp(queryParams.search, "i");
      baseQuery.$or = [{ title: regex }, { slug: regex }];
    }

    const { filter, skip, limit, sort, page } = applyPaginationAndFilter(
      baseQuery,
      queryParams,
    );
    const [pages, total] = await Promise.all([
      Page.find(filter).sort(sort).skip(skip).limit(limit),
      Page.countDocuments(filter),
    ]);
    return paginatedResponse(pages, total, page, limit);
  }

  async createPage(data) {
    return Page.create(data);
  }

  async getPageById(id) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw { message: "Invalid page ID.", statusCode: 400 };
    }
    return Page.findOne({ _id: id, isDeleted: false });
  }

  async updatePage(id, data) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw { message: "Invalid page ID.", statusCode: 400 };
    }
    return Page.findOneAndUpdate(
      { _id: id, isDeleted: false },
      { $set: data },
      { new: true },
    );
  }

  async deletePage(id) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw { message: "Invalid page ID.", statusCode: 400 };
    }
    return Page.findByIdAndUpdate(id, { isDeleted: true }, { new: true });
  }

  async exportPages(queryParams) {
    const result = await this.getAllPages({
      ...queryParams,
      limit: 10000,
      page: 1,
    });
    const headers = ["Title", "Slug", "Status", "Created At"];
    const rows = result.data.map((p) => ({
      Title: p.title || "N/A",
      Slug: p.slug || "N/A",
      Status: p.status || "N/A",
      "Created At": p.createdAt
        ? new Date(p.createdAt).toISOString().substring(0, 10)
        : "N/A",
    }));
    return generateCsv(rows, headers);
  }

  async getAllCampaigns(queryParams) {
    const baseQuery = { isDeleted: false };
    if (queryParams.status) baseQuery.status = queryParams.status;
    if (queryParams.type) baseQuery.type = queryParams.type;
    if (queryParams.search) {
      const regex = new RegExp(queryParams.search, "i");
      baseQuery.$or = [{ name: regex }];
    }

    const { filter, skip, limit, sort, page } = applyPaginationAndFilter(
      baseQuery,
      queryParams,
    );
    const [campaigns, total] = await Promise.all([
      Campaign.find(filter).sort(sort).skip(skip).limit(limit),
      Campaign.countDocuments(filter),
    ]);

    const response = paginatedResponse(campaigns, total, page, limit);
    if (page === 1) {
      const [activeCount, summary] = await Promise.all([
        Campaign.countDocuments({ isDeleted: false, status: "active" }),
        Campaign.aggregate([
          { $match: { isDeleted: false } },
          {
            $group: {
              _id: null,
              totalBudget: { $sum: "$budget" },
              totalSpent: { $sum: "$spent" },
            },
          },
        ]),
      ]);
      response.summary = {
        totalCampaigns: total,
        activeCampaigns: activeCount,
        totalBudget: summary[0]?.totalBudget || 0,
        totalSpent: summary[0]?.totalSpent || 0,
      };
    }
    return response;
  }

  async createCampaign(createdBy, data) {
    return Campaign.create({ ...data, createdBy });
  }

  async updateCampaign(id, data) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw { message: "Invalid campaign ID.", statusCode: 400 };
    }
    return Campaign.findOneAndUpdate(
      { _id: id, isDeleted: false },
      { $set: data },
      { new: true },
    );
  }

  async changeCampaignStatus(id, status) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw { message: "Invalid campaign ID.", statusCode: 400 };
    }
    const valid = ["draft", "active", "paused", "completed", "cancelled"];
    if (!valid.includes(status)) {
      throw { message: "Invalid status.", statusCode: 400 };
    }
    return Campaign.findByIdAndUpdate(id, { status }, { new: true });
  }

  async exportCampaigns(queryParams) {
    const result = await this.getAllCampaigns({
      ...queryParams,
      limit: 10000,
      page: 1,
    });
    const headers = ["Name", "Type", "Budget", "Spent", "Status", "Created At"];
    const rows = result.data.map((c) => ({
      Name: c.name || "N/A",
      Type: c.type || "N/A",
      Budget: c.budget || 0,
      Spent: c.spent || 0,
      Status: c.status || "N/A",
      "Created At": c.createdAt
        ? new Date(c.createdAt).toISOString().substring(0, 10)
        : "N/A",
    }));
    return generateCsv(rows, headers);
  }

  async getCampaignById(id) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw { message: 'Invalid campaign ID.', statusCode: 400 };
    }
    const campaign = await Campaign.findOne({ _id: id, isDeleted: false });
    if (!campaign) throw { message: 'Campaign not found.', statusCode: 404 };
    return campaign;
  }

  async deleteCampaign(id) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw { message: 'Invalid campaign ID.', statusCode: 400 };
    }
    const campaign = await Campaign.findByIdAndUpdate(
      id,
      { isDeleted: true },
      { new: true }
    );
    if (!campaign) throw { message: 'Campaign not found.', statusCode: 404 };
    return { message: 'Campaign deleted successfully.' };
  }

  // ─────────────────────────────
  // ■■■ SUPPORT ■■■
  // ─────────────────────────────

  async getAllTickets(queryParams) {
    const baseQuery = {};
    if (queryParams.status) baseQuery.status = queryParams.status;
    if (queryParams.priority) baseQuery.priority = queryParams.priority;
    if (queryParams.search) {
      const regex = new RegExp(queryParams.search, "i");
      baseQuery.$or = [{ subject: regex }];
    }

    const { filter, skip, limit, sort, page } = applyPaginationAndFilter(
      baseQuery,
      queryParams,
    );
    const tickets = await Ticket.find(filter)
      .populate("createdBy", "name email")
      .populate("assignedTo", "name")
      .sort(sort)
      .skip(skip)
      .limit(limit);

    const formatted = tickets.map((t) => ({
      ticketId: t._id,
      subject: t.subject,
      user: { name: t.createdBy?.name, email: t.createdBy?.email },
      priority: t.priority,
      status: t.status,
      assignedTo: t.assignedTo,
      createdAt: t.createdAt,
    }));

    const total = await Ticket.countDocuments(filter);
    return paginatedResponse(formatted, total, page, limit);
  }

  async createTicket(userId, data) {
    return Ticket.create({ ...data, createdBy: userId, status: "open" });
  }

  async getTicketById(id) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw { message: "Invalid ticket ID.", statusCode: 400 };
    }
    return Ticket.findById(id)
      .populate("createdBy", "name email")
      .populate("assignedTo", "name")
      .populate("replies.repliedBy", "name");
  }

  async updateTicketStatus(ticketId, status) {
    if (!mongoose.Types.ObjectId.isValid(ticketId)) {
      throw { message: "Invalid ticket ID.", statusCode: 400 };
    }
    const valid = ["open", "in_progress", "resolved", "closed"];
    if (!valid.includes(status)) {
      throw { message: "Invalid status.", statusCode: 400 };
    }
    const update = { status };
    if (status === "resolved") update.resolvedAt = new Date();
    if (status === "closed") update.closedAt = new Date();
    return Ticket.findByIdAndUpdate(ticketId, update, { new: true });
  }

  async assignTicket(ticketId, assignedToId) {
    if (!mongoose.Types.ObjectId.isValid(ticketId)) {
      throw { message: "Invalid ticket ID.", statusCode: 400 };
    }
    return Ticket.findByIdAndUpdate(
      ticketId,
      { assignedTo: assignedToId, assignedAt: new Date() },
      { new: true },
    );
  }

  async replyToTicket(id, message, internal, repliedBy) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw { message: "Invalid ticket ID.", statusCode: 400 };
    }
    return Ticket.findByIdAndUpdate(
      id,
      { $push: { replies: { message, internal, repliedBy } } },
      { new: true },
    );
  }

  async exportTickets(queryParams) {
    const result = await this.getAllTickets({
      ...queryParams,
      limit: 10000,
      page: 1,
    });
    const headers = ["Subject", "User", "Priority", "Status", "Created At"];
    const rows = result.data.map((t) => ({
      Subject: t.subject || "N/A",
      User: t.user?.name || "N/A",
      Priority: t.priority || "N/A",
      Status: t.status || "N/A",
      "Created At": t.createdAt
        ? new Date(t.createdAt).toISOString().substring(0, 10)
        : "N/A",
    }));
    return generateCsv(rows, headers);
  }

  async getAllQueries(queryParams) {
    const baseQuery = {};
    if (queryParams.status) baseQuery.status = queryParams.status;
    if (queryParams.category) baseQuery.category = queryParams.category;
    if (queryParams.search) {
      const regex = new RegExp(queryParams.search, "i");
      baseQuery.$or = [
        { subject: regex },
        { message: regex },
        { name: regex },
        { email: regex }
      ];
    }

    const { filter, skip, limit, sort, page } = applyPaginationAndFilter(
      baseQuery,
      queryParams,
    );
    const [queries, total] = await Promise.all([
      Query.find(filter)
        .populate("userId", "name email")
        .populate("assignedTo", "name")
        .sort(sort)
        .skip(skip)
        .limit(limit),
      Query.countDocuments(filter),
    ]);

    const formatted = queries.map((q) => ({
      queryId: q._id,
      id: q._id,
      name: q.name,
      email: q.email,
      phone: q.phone,
      subject: q.subject || "No Subject",
      message: q.message,
      user: { 
        name: q.userId?.name || q.name || "N/A", 
        email: q.userId?.email || q.email || "-" 
      },
      query: q.message,
      category: q.category,
      status: q.status,
      assignedTo: q.assignedTo,
      replies: q.replies,
      createdAt: q.createdAt,
    }));

    return paginatedResponse(formatted, total, page, limit);
  }

  async getQueryById(id) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw { message: "Invalid query ID.", statusCode: 400 };
    }
    return Query.findById(id)
      .populate("assignedTo", "name")
      .populate("replies.repliedBy", "name");
  }

  async updateQueryStatus(queryId, status) {
    if (!mongoose.Types.ObjectId.isValid(queryId)) {
      throw { message: "Invalid query ID.", statusCode: 400 };
    }
    return Query.findByIdAndUpdate(queryId, { status }, { new: true });
  }

  async assignQuery(queryId, assignedToId) {
    if (!mongoose.Types.ObjectId.isValid(queryId)) {
      throw { message: "Invalid query ID.", statusCode: 400 };
    }
    return Query.findByIdAndUpdate(
      queryId,
      { assignedTo: assignedToId },
      { new: true },
    );
  }

  async replyToQuery(queryId, userId, message) {
    if (!mongoose.Types.ObjectId.isValid(queryId)) {
      throw { message: "Invalid query ID.", statusCode: 400 };
    }
    return Query.findByIdAndUpdate(
      queryId,
      {
        $push: { replies: { repliedBy: userId, message } },
        status: "in_progress",
      },
      { new: true },
    );
  }

  async deleteQuery(id) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw { message: "Invalid query ID.", statusCode: 400 };
    }
    return Query.deleteOne({ _id: id });
  }

  async exportQueries(queryParams) {
    const result = await this.getAllQueries({
      ...queryParams,
      limit: 10000,
      page: 1,
    });
    const headers = ["Query", "User", "Category", "Status", "Created At"];
    const rows = result.data.map((q) => ({
      Query: q.query || "N/A",
      User: q.user?.name || "N/A",
      Category: q.category || "N/A",
      Status: q.status || "N/A",
      "Created At": q.createdAt
        ? new Date(q.createdAt).toISOString().substring(0, 10)
        : "N/A",
    }));
    return generateCsv(rows, headers);
  }

  // ─────────────────────────────
  // ■■■ KYC VERIFICATION ■■
  // ─────────────────────────────

  async getAllKYC(queryParams) {
    const baseQuery = {};
    if (queryParams.search) {
      const regex = new RegExp(queryParams.search, "i");
      const matchingUsers = await User.find({
        $or: [{ name: regex }, { email: regex }, { phone: regex }],
      }).select("_id");
      baseQuery.userId = { $in: matchingUsers.map((u) => u._id) };
    }
    if (queryParams.status) baseQuery.status = queryParams.status;
    if (queryParams.startDate || queryParams.endDate) {
      baseQuery.submittedAt = {};
      if (queryParams.startDate)
        baseQuery.submittedAt.$gte = new Date(queryParams.startDate);
      if (queryParams.endDate)
        baseQuery.submittedAt.$lte = new Date(queryParams.endDate);
    }

    const { filter, skip, limit, sort, page } = applyPaginationAndFilter(
      baseQuery,
      queryParams,
    );
    const [kycList, total] = await Promise.all([
      KYC.find(filter)
        .populate("userId", "name email phone role")
        .sort(sort)
        .skip(skip)
        .limit(limit),
      KYC.countDocuments(filter),
    ]);

    const formatted = kycList.map((k) => ({
      kycId: k._id,
      user: {
        id: k.userId?._id,
        name: k.userId?.name,
        email: k.userId?.email,
        phone: k.userId?.phone,
        role: k.userId?.role,
      },
      documents: k.documents,
      status: k.status,
      submittedAt: k.submittedAt,
      rejectedReason: k.rejectedReason,
    }));

    const response = paginatedResponse(formatted, total, page, limit);
    if (page === 1) {
      const [totalCount, pending, approved, rejected] = await Promise.all([
        KYC.countDocuments({}),
        KYC.countDocuments({ status: "pending" }),
        KYC.countDocuments({ status: "approved" }),
        KYC.countDocuments({ status: "rejected" }),
      ]);
      response.summary = {
        totalKyc: totalCount,
        pendingKyc: pending,
        approvedKyc: approved,
        rejectedKyc: rejected,
      };
    }
    return response;
  }

  async getKYCById(id) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw { message: "Invalid KYC ID.", statusCode: 400 };
    }
    return KYC.findById(id).populate("userId", "name email phone role");
  }

  async updateKYCStatus(kycId, adminId, status, reason = "") {
    if (!mongoose.Types.ObjectId.isValid(kycId)) {
      throw { message: "Invalid KYC ID.", statusCode: 400 };
    }
    const valid = ["approved", "rejected", "pending"];
    if (!valid.includes(status)) {
      throw { message: "Invalid status.", statusCode: 400 };
    }
    const update = {
      status,
      lastReviewedAt: new Date(),
      lastReviewedBy: adminId,
    };
    if (status === "approved") {
      update.approvedAt = new Date();
      update.approvedBy = adminId;
      update.rejectionReason = null;
    } else if (status === "rejected") {
      if (!reason)
        throw { message: "Rejection reason required.", statusCode: 400 };
      update.rejectedReason = reason;
    }
    const kyc = await KYC.findByIdAndUpdate(kycId, update, { new: true });
    if (kyc) {
      await User.findByIdAndUpdate(kyc.userId, { kycStatus: status });

      const student = await Student.findOne({ userId: kyc.userId }).select('userId assignedCounselorId');
      if (student && student.assignedCounselorId) {
        const user = await User.findById(kyc.userId).select('name');
        await Notification.create({
          userId: student.assignedCounselorId,
          title: 'KYC Status Updated',
          message: `Student "${user?.name || 'Unknown'}" KYC status changed to "${status}".`,
          type: 'kyc',
          isRead: false
        });
        if (global.io) {
          global.io.to('user:' + student.assignedCounselorId.toString()).emit('new_notification', {
            title: 'KYC Status Updated',
            message: `Student "${user?.name || 'Unknown'}" KYC status changed to "${status}".`,
            type: 'kyc'
          });
        }
      }
    }
    return kyc;
  }

  async exportKYC(queryParams) {
    const result = await this.getAllKYC({
      ...queryParams,
      limit: 10000,
      page: 1,
    });
    const headers = ["User", "Email", "Status", "Submitted At"];
    const rows = result.data.map((k) => ({
      User: k.user?.name || "N/A",
      Email: k.user?.email || "N/A",
      Status: k.status || "N/A",
      "Submitted At": k.submittedAt
        ? new Date(k.submittedAt).toISOString().substring(0, 10)
        : "N/A",
    }));
    return generateCsv(rows, headers);
  }

  // ─────────────────────────────
  // ■■■ DOCUMENT VERIFICATION ■■
  // ─────────────────────────────

  async getAllDocuments(queryParams) {
    const baseQuery = { isDeleted: false };
    if (queryParams.search) {
      const regex = new RegExp(queryParams.search, "i");
      const matchingUsers = await User.find({
        $or: [{ name: regex }, { email: regex }],
      }).select("_id");
      const students = await Student.find({
        userId: { $in: matchingUsers.map((u) => u._id) },
      }).select("_id");
      baseQuery.studentId = { $in: students.map((s) => s._id) };
    }
    if (queryParams.status) baseQuery.status = queryParams.status;
    if (queryParams.type) baseQuery.type = queryParams.type;
    if (queryParams.applicationId) baseQuery.applicationId = queryParams.applicationId;

    const { filter, skip, limit, sort, page } = applyPaginationAndFilter(
      baseQuery,
      queryParams,
    );
    const [documents, total] = await Promise.all([
      Document.find(filter)
        .populate({
          path: "studentId",
          populate: { path: "userId", select: "name email phone role" },
        })
        .populate("verifiedBy", "name")
        .sort(sort)
        .skip(skip)
        .limit(limit),
      Document.countDocuments(filter),
    ]);

    const formatted = documents.map((d) => ({
      documentId: d._id,
      user: {
        id: d.studentId?.userId?._id,
        name: d.studentId?.userId?.name,
        email: d.studentId?.userId?.email,
        phone: d.studentId?.userId?.phone,
        role: d.studentId?.userId?.role,
      },
      documentType: d.type || d.documentType,
      documentName: d.name || d.documentName,
      documentUrl: d.fileUrl || d.documentUrl,
      status: d.status,
      uploadedAt: d.uploadedAt,
      rejectionReason: d.rejectionReason,
      verifiedBy: d.verifiedBy,
      verifiedAt: d.verifiedAt,
    }));

    const response = paginatedResponse(formatted, total, page, limit);
    if (page === 1) {
      const [totalCount, pending, verified, rejected] = await Promise.all([
        Document.countDocuments({ isDeleted: false }),
        Document.countDocuments({ isDeleted: false, status: "pending" }),
        Document.countDocuments({ isDeleted: false, status: "verified" }),
        Document.countDocuments({ isDeleted: false, status: "rejected" }),
      ]);
      response.summary = {
        totalDocuments: totalCount,
        pendingDocs: pending,
        verifiedDocs: verified,
        rejectedDocs: rejected,
      };
    }
    return response;
  }

  async getDocumentById(id) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw { message: "Invalid document ID.", statusCode: 400 };
    }
    return Document.findOne({ _id: id, isDeleted: false })
      .populate({
        path: "studentId",
        populate: { path: "userId", select: "name email phone role" },
      })
      .populate("verifiedBy", "name");
  }

  async updateDocumentStatus(documentId, adminId, status, reason = "") {
    if (!mongoose.Types.ObjectId.isValid(documentId)) {
      throw { message: "Invalid document ID.", statusCode: 400 };
    }
    const valid = ["verified", "rejected", "pending"];
    if (!valid.includes(status)) {
      throw { message: "Invalid status.", statusCode: 400 };
    }
    const update = { status, verifiedAt: new Date(), verifiedBy: adminId };
    if (status === "rejected") {
      if (!reason)
        throw { message: "Rejection reason required.", statusCode: 400 };
      update.rejectionReason = reason;
    } else {
      update.rejectionReason = null;
    }
    const doc = await Document.findByIdAndUpdate(documentId, update, { new: true });
    if (doc && doc.applicationId) {
      await Application.updateOne(
        { _id: doc.applicationId, "documents.url": doc.fileUrl },
        { 
          $set: { 
            "documents.$.status": status
          } 
        }
      );
    }
    return doc;
  }

  async exportDocuments(queryParams) {
    const result = await this.getAllDocuments({
      ...queryParams,
      limit: 10000,
      page: 1,
    });
    const headers = ["Document", "User", "Type", "Status", "Uploaded At"];
    const rows = result.data.map((d) => ({
      Document: d.documentName || "N/A",
      User: d.user?.name || "N/A",
      Type: d.documentType || "N/A",
      Status: d.status || "N/A",
      "Uploaded At": d.uploadedAt
        ? new Date(d.uploadedAt).toISOString().substring(0, 10)
        : "N/A",
    }));
    return generateCsv(rows, headers);
  }

  // ─────────────────────────────
  // ■■■ FRAUD DETECTION ■■
  // ─────────────────────────────

  async getAllFraudReports(queryParams) {
    const baseQuery = {};
    if (queryParams.search) {
      const regex = new RegExp(queryParams.search, "i");
      const matchingUsers = await User.find({
        $or: [{ name: regex }, { email: regex }, { phone: regex }],
      }).select("_id");
      baseQuery.userId = { $in: matchingUsers.map((u) => u._id) };
    }
    if (queryParams.status) baseQuery.status = queryParams.status;
    if (queryParams.riskLevel) baseQuery.riskLevel = queryParams.riskLevel;

    const { filter, skip, limit, sort, page } = applyPaginationAndFilter(
      baseQuery,
      queryParams,
    );
    const [reports, total] = await Promise.all([
      FraudAlert.find(filter)
        .populate("userId", "name email phone role isBlocked")
        .sort(sort)
        .skip(skip)
        .limit(limit),
      FraudAlert.countDocuments(filter),
    ]);

    const formatted = reports.map((r) => ({
      fraudId: r._id,
      user: {
        id: r.userId?._id,
        name: r.userId?.name,
        email: r.userId?.email,
        phone: r.userId?.phone,
        role: r.userId?.role,
        isBlocked: r.userId?.isBlocked,
      },
      activityType: r.activityType,
      riskLevel: r.riskLevel,
      status: r.status,
      details: r.details,
      createdAt: r.createdAt,
    }));

    return paginatedResponse(formatted, total, page, limit);
  }

  async getFraudReportById(id) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw { message: "Invalid fraud report ID.", statusCode: 400 };
    }
    return FraudAlert.findById(id).populate(
      "userId",
      "name email phone role isBlocked",
    );
  }

  async runFraudDetection() {
    const duplicateUsers = await User.aggregate([
      {
        $group: {
          _id: { email: "$email" },
          count: { $sum: 1 },
          ids: { $push: "$_id" },
        },
      },
      { $match: { count: { $gt: 1 } } },
    ]);

    const rejectedDocs = await Document.aggregate([
      { $match: { status: "rejected" } },
      { $group: { _id: "$studentId", count: { $sum: 1 } } },
      { $match: { count: { $gte: 2 } } },
    ]);

    let alertsGenerated = 0;
    for (const dup of duplicateUsers) {
      for (const userId of dup.ids) {
        const exists = await FraudAlert.findOne({
          userId,
          activityType: "multiple_accounts",
          status: { $in: ["open", "under_investigation"] },
        });
        if (!exists) {
          await FraudAlert.create({
            userId,
            activityType: "multiple_accounts",
            riskLevel: "high",
            status: "open",
            details: { duplicateEmails: dup.count },
          });
          alertsGenerated++;
        }
      }
    }

    for (const rd of rejectedDocs) {
      const exists = await FraudAlert.findOne({
        userId: rd._id,
        activityType: "fake_documents",
        status: { $in: ["open", "under_investigation"] },
      });
      if (!exists) {
        await FraudAlert.create({
          userId: rd._id,
          activityType: "fake_documents",
          riskLevel: "high",
          status: "open",
          details: { rejectedCount: rd.count },
        });
        alertsGenerated++;
      }
    }

    return { success: true, newAlertsGenerated: alertsGenerated };
  }

  async handleFraudAction(fraudId, adminId, actionPayload) {
    if (!mongoose.Types.ObjectId.isValid(fraudId)) {
      throw { message: "Invalid fraud report ID.", statusCode: 400 };
    }
    const { action } = actionPayload;
    const update = { status: "resolved", resolution: null };

    if (action === "mark_safe") {
      update.resolution = "false_positive";
    } else if (action === "block_user") {
      update.action = "account_suspended";
      const alert = await FraudAlert.findById(fraudId).populate("userId");
      if (alert && alert.userId && typeof alert.userId === "object") {
        await User.findByIdAndUpdate(alert.userId._id || alert.userId, {
          isBlocked: true,
          isActive: false,
        });
      } else if (alert && alert.userId) {
        await User.findByIdAndUpdate(alert.userId, {
          isBlocked: true,
          isActive: false,
        });
      }
    } else if (action === "escalate") {
      update.status = "under_investigation";
      update.riskLevel = "critical";
    }

    return FraudAlert.findByIdAndUpdate(fraudId, update, { new: true });
  }

  async exportFraudReports(queryParams) {
    const result = await this.getAllFraudReports({
      ...queryParams,
      limit: 10000,
      page: 1,
    });
    const headers = ["User", "Activity", "Risk", "Status", "Created At"];
    const rows = result.data.map((r) => ({
      User: r.user?.name || "N/A",
      Activity: r.activityType || "N/A",
      Risk: r.riskLevel || "N/A",
      Status: r.status || "N/A",
      "Created At": r.createdAt
        ? new Date(r.createdAt).toISOString().substring(0, 10)
        : "N/A",
    }));
    return generateCsv(rows, headers);
  }

  // ════════════════════════════════════════════
  // SECTION: NOTIFICATIONS + LOGS + DASHBOARD
  // ════════════════════════════════════════════

  // ─────────────────────────────
  // ■■■ NOTIFICATIONS ■■■
  // ─────────────────────────────

  async getNotifications(adminId, queryParams) {
    const baseQuery = { userId: adminId, isDeleted: { $ne: true } };

    if (queryParams.type) baseQuery.type = queryParams.type;
    if (queryParams.status === "read") baseQuery.isRead = true;
    if (queryParams.status === "unread") baseQuery.isRead = false;
    if (queryParams.search) {
      const regex = new RegExp(queryParams.search, "i");
      baseQuery.$or = [{ title: regex }, { message: regex }];
    }
    if (queryParams.startDate || queryParams.endDate) {
      baseQuery.createdAt = {};
      if (queryParams.startDate)
        baseQuery.createdAt.$gte = new Date(queryParams.startDate);
      if (queryParams.endDate)
        baseQuery.createdAt.$lte = new Date(queryParams.endDate);
    }

    const { filter, skip, limit, sort, page } = applyPaginationAndFilter(
      baseQuery,
      queryParams,
    );
    const [notifications, total] = await Promise.all([
      Notification.find(filter).sort(sort).skip(skip).limit(limit),
      Notification.countDocuments(filter),
    ]);

    const formatted = notifications.map((n) => ({
      id: n._id,
      notificationId: n._id,
      title: n.title,
      message: n.message,
      type: n.type,
      read: n.isRead,
      status: n.isRead ? "read" : "unread",
      createdAt: n.createdAt,
    }));

    return paginatedResponse(formatted, total, page, limit);
  }

  async createNotification(adminId, payload) {
    const { title, message, type = "system", targetUserId, recipients } = payload;
    if (!title || !message) {
      throw { message: "Title and message are required.", statusCode: 400 };
    }

    let targetUserIds = [];

    if (recipients) {
      if (recipients === "all") {
        const users = await User.find({ isDeleted: false, isActive: true }).select("_id");
        targetUserIds = users.map((u) => u._id);
      } else if (typeof recipients === "string" && Object.values(ROLES).includes(recipients)) {
        const users = await User.find({ role: recipients, isDeleted: false, isActive: true }).select("_id");
        targetUserIds = users.map((u) => u._id);
      } else if (Array.isArray(recipients)) {
        targetUserIds = recipients;
      } else if (mongoose.Types.ObjectId.isValid(recipients)) {
        targetUserIds = [recipients];
      }
    } else if (targetUserId) {
      targetUserIds = [targetUserId];
    }

    if (targetUserIds.length === 0) {
      targetUserIds = [adminId];
    }

    const notificationsData = targetUserIds.map((userId) => ({
      userId,
      title,
      message,
      type,
    }));

    let result;
    if (notificationsData.length === 1) {
      result = await Notification.create(notificationsData[0]);
      try {
        const { emitToUser } = require("../../socket/socket");
        emitToUser(targetUserIds[0].toString(), "new_notification", result);
      } catch (err) {
        logger.warn(`Failed to emit socket notification: ${err.message}`);
      }
    } else {
      result = await Notification.insertMany(notificationsData);
      try {
        const { emitToUser } = require("../../socket/socket");
        targetUserIds.forEach((uid, index) => {
          const singleNotif = result[index];
          if (singleNotif) {
            emitToUser(uid.toString(), "new_notification", singleNotif);
          }
        });
      } catch (err) {
        logger.warn(`Failed to emit bulk socket notifications: ${err.message}`);
      }
    }

    await this.logActivity(
      adminId,
      AUDIT_ACTIONS.CREATED,
      AUDIT_TYPES.NOTIFICATIONS,
      { count: targetUserIds.length },
    );

    return Array.isArray(result) ? result[0] : result;
  }

  async markNotificationRead(adminId, notificationId) {
    if (!mongoose.Types.ObjectId.isValid(notificationId)) {
      throw { message: "Invalid notification ID.", statusCode: 400 };
    }
    const notification = await Notification.findOneAndUpdate(
      { _id: notificationId, userId: adminId, isDeleted: { $ne: true } },
      { isRead: true, readAt: new Date() },
      { new: true },
    );
    if (!notification)
      throw { message: "Notification not found.", statusCode: 404 };
    return notification;
  }

  async markAllNotificationsRead(adminId) {
    await Notification.updateMany(
      { userId: adminId, isRead: false, isDeleted: { $ne: true } },
      { isRead: true, readAt: new Date() },
    );
    return { success: true };
  }

  async getUnreadCount(adminId) {
    const count = await Notification.countDocuments({
      userId: adminId,
      isRead: false,
      isDeleted: { $ne: true },
    });
    return { unreadCount: count };
  }

  async deleteNotification(adminId, notificationId) {
    if (!mongoose.Types.ObjectId.isValid(notificationId)) {
      throw { message: "Invalid notification ID.", statusCode: 400 };
    }
    const notification = await Notification.findOneAndUpdate(
      { _id: notificationId, userId: adminId, isDeleted: { $ne: true } },
      { isDeleted: true },
      { new: true },
    );
    if (!notification)
      throw { message: "Notification not found.", statusCode: 404 };
    return { success: true };
  }

  async exportNotifications(adminId, queryParams) {
    const result = await this.getNotifications(adminId, {
      ...queryParams,
      limit: 10000,
      page: 1,
    });
    const headers = ["Title", "Message", "Type", "Status", "Created At"];
    const rows = result.data.map((n) => ({
      Title: n.title || "N/A",
      Message: n.message || "N/A",
      Type: n.type || "N/A",
      Status: n.status || "N/A",
      "Created At": n.createdAt
        ? new Date(n.createdAt).toISOString().substring(0, 10)
        : "N/A",
    }));
    return generateCsv(rows, headers);
  }

  async sendBulkNotifications(data) {
    const { type, recipients, subject, message } = data;

    if (!recipients?.length) {
      throw { message: "Recipients required.", statusCode: 400 };
    }
    if (!subject || !message) {
      throw { message: "Subject and message are required.", statusCode: 400 };
    }

    const notifications = recipients.map((userId) => ({
      userId,
      title: subject,
      message,
      type: type || "bulk",
      isRead: false,
      createdAt: new Date(),
    }));

    await Notification.insertMany(notifications);
    return { sent: recipients.length, failed: 0 };
  }

  async scheduleNotification(data) {
    const {
      scheduledAt,
      recipients,
      subject,
      message,
      type = "scheduled",
    } = data;

    if (!scheduledAt || new Date(scheduledAt) <= new Date()) {
      throw {
        message: "Scheduled time must be in the future.",
        statusCode: 400,
      };
    }
    if (!recipients?.length) {
      throw { message: "Recipients required.", statusCode: 400 };
    }
    if (!subject || !message) {
      throw { message: "Subject and message are required.", statusCode: 400 };
    }

    const notifications = recipients.map((userId) => ({
      userId,
      title: subject,
      message,
      type,
      isRead: false,
      createdAt: new Date(),
      scheduledAt: new Date(scheduledAt),
      status: "scheduled",
    }));

    await Notification.insertMany(notifications);
    return {
      message: "Notification scheduled.",
      scheduledAt,
      count: recipients.length,
    };
  }

  // ─────────────────────────────
  // ■■■ ACTIVITY LOGS ■■■
  // ─────────────────────────────

  async getActivityLogs(queryParams) {
    const baseQuery = {};

    if (queryParams.userId) baseQuery.userId = queryParams.userId;
    if (queryParams.action) baseQuery.action = queryParams.action;
    if (queryParams.module) baseQuery.type = queryParams.module;

    if (queryParams.user || queryParams.role) {
      const userFilter = {};
      if (queryParams.user) {
        const regex = new RegExp(queryParams.user, "i");
        userFilter.name = regex;
      }
      if (queryParams.role) userFilter.role = queryParams.role;

      const users = await User.find(userFilter).select("_id");
      baseQuery.userId = { $in: users.map((u) => u._id) };
    }

    if (queryParams.startDate || queryParams.endDate) {
      baseQuery.createdAt = {};
      if (queryParams.startDate)
        baseQuery.createdAt.$gte = new Date(queryParams.startDate);
      if (queryParams.endDate)
        baseQuery.createdAt.$lte = new Date(queryParams.endDate);
    }

    const { filter, skip, limit, sort, page } = applyPaginationAndFilter(
      baseQuery,
      queryParams,
    );
    const [logs, total] = await Promise.all([
      AuditLog.find(filter)
        .populate("userId", "name role email")
        .sort(sort)
        .skip(skip)
        .limit(limit),
      AuditLog.countDocuments(filter),
    ]);

    const formatted = logs.map((l) => ({
      logId: l._id,
      user: {
        name: l.userId?.name || "System",
        role: l.userId?.role || "system",
        email: l.userId?.email || "",
      },
      action: typeof l.action === "string" ? l.action : String(l.action || "info"),
      module: l.type || "system",
      description: typeof l.description === "string" ? l.description : (l.metadata ? JSON.stringify(l.metadata) : "—"),
      ipAddress: l.ipAddress || "—",
      createdAt: l.createdAt,
    }));

    return paginatedResponse(formatted, total, page, limit);
  }

  async exportActivityLogs(queryParams) {
    const result = await this.getActivityLogs({
      ...queryParams,
      limit: 10000,
      page: 1,
    });
    const headers = [
      "User",
      "Role",
      "Action",
      "Module",
      "Description",
      "IP Address",
      "Created At",
    ];
    const rows = result.data.map((l) => ({
      User: l.user?.name || "N/A",
      Role: l.user?.role || "N/A",
      Action: l.action || "N/A",
      Module: l.module || "N/A",
      Description: l.description || "N/A",
      "IP Address": l.ipAddress || "N/A",
      "Created At": l.createdAt
        ? new Date(l.createdAt).toISOString().substring(0, 10)
        : "N/A",
    }));
    return generateCsv(rows, headers);
  }

  // ─────────────────────────────
  // ■■■ DASHBOARD ■■■
  // ─────────────────────────────

  async getDashboardStats() {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const [
      totalUsers,
      totalColleges,
      totalStudents,
      totalApplications,
      totalLeads,
      totalCounselors,
      totalAgents,
      totalPayments,
      newUsersThisMonth,
      newCollegesThisMonth,
      newStudentsThisMonth,
      newApplicationsThisMonth,
      pendingPayments,
      completedPayments,
    ] = await Promise.all([
      User.countDocuments({ isDeleted: false }),
      College.countDocuments({ isDeleted: false }),
      Student.countDocuments({ isDeleted: { $ne: true } }),
      Application.countDocuments({ isDeleted: false }),
      Lead.countDocuments({ isDeleted: false }),
      User.countDocuments({ role: ROLES.COUNSELOR, isDeleted: false }),
      User.countDocuments({ role: ROLES.AGENT, isDeleted: false }),
      Payment.countDocuments({ isDeleted: false }),
      User.countDocuments({
        createdAt: { $gte: startOfMonth },
        isDeleted: false,
      }),
      College.countDocuments({
        createdAt: { $gte: startOfMonth },
        isDeleted: false,
      }),
      Student.countDocuments({
        createdAt: { $gte: startOfMonth },
        isDeleted: false,
      }),
      Application.countDocuments({
        createdAt: { $gte: startOfMonth },
        isDeleted: false,
      }),
      Payment.countDocuments({ status: "pending", isDeleted: false }),
      Payment.countDocuments({ status: "success", isDeleted: false }),
    ]);

    return {
      totalUsers,
      totalColleges,
      totalStudents,
      totalApplications,
      totalLeads,
      totalCounselors,
      totalAgents,
      totalPayments,
      newUsersThisMonth,
      newCollegesThisMonth,
      newStudentsThisMonth,
      newApplicationsThisMonth,
      pendingPayments,
      completedPayments,
      generatedAt: new Date(),
    };
  }

  async getDashboardCharts(query) {
    const months = parseInt(query.months) || 6;
    const now = new Date();

    // Calculate start month (inclusive) - go back 'months' months from current
    const startDate = new Date(
      now.getFullYear(),
      now.getMonth() - months + 1,
      1,
    );

    // endDate: last day of current month to include current month data
    const endDate = new Date(
      now.getFullYear(),
      now.getMonth() + 1,
      0,
      23,
      59,
      59,
      999,
    );

    const monthLabels = [];
    for (let i = 0; i < months; i++) {
      const d = new Date(now.getFullYear(), now.getMonth() - months + i + 1, 1);
      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(2, "0");
      monthLabels.push(`${year}-${month}`);
    }

    const [
      applicationsRaw,
      usersRaw,
      collegesRaw,
      paymentsRaw,
      revenueRaw,
      leadsRaw,
    ] = await Promise.all([
      Application.aggregate([
        {
          $match: {
            createdAt: { $gte: startDate, $lte: endDate },
            isDeleted: { $ne: true },
          },
        },
        {
          $group: {
            _id: {
              $dateToString: {
                format: "%Y-%m",
                date: "$createdAt",
                timezone: "UTC",
              },
            },
            count: { $sum: 1 },
          },
        },
      ]),
      User.aggregate([
        {
          $match: {
            createdAt: { $gte: startDate, $lte: endDate },
            isDeleted: { $ne: true },
          },
        },
        {
          $group: {
            _id: {
              $dateToString: {
                format: "%Y-%m",
                date: "$createdAt",
                timezone: "UTC",
              },
            },
            count: { $sum: 1 },
          },
        },
      ]),
      College.aggregate([
        {
          $match: {
            createdAt: { $gte: startDate, $lte: endDate },
            isDeleted: { $ne: true },
          },
        },
        {
          $group: {
            _id: {
              $dateToString: {
                format: "%Y-%m",
                date: "$createdAt",
                timezone: "UTC",
              },
            },
            count: { $sum: 1 },
          },
        },
      ]),
      Payment.aggregate([
        {
          $match: {
            createdAt: { $gte: startDate, $lte: endDate },
            isDeleted: { $ne: true },
          },
        },
        {
          $group: {
            _id: {
              $dateToString: {
                format: "%Y-%m",
                date: "$createdAt",
                timezone: "UTC",
              },
            },
            count: { $sum: 1 },
          },
        },
      ]),
      Transaction.aggregate([
        {
          $match: {
            createdAt: { $gte: startDate, $lte: endDate },
            status: "success",
            type: "credit",
          },
        },
        {
          $group: {
            _id: {
              $dateToString: {
                format: "%Y-%m",
                date: "$createdAt",
                timezone: "UTC",
              },
            },
            revenue: { $sum: "$amount" },
          },
        },
      ]),
      Lead.aggregate([
        {
          $match: {
            createdAt: { $gte: startDate, $lte: endDate },
            isDeleted: { $ne: true },
          },
        },
        {
          $group: {
            _id: {
              $dateToString: {
                format: "%Y-%m",
                date: "$createdAt",
                timezone: "UTC",
              },
            },
            count: { $sum: 1 },
          },
        },
      ]),
    ]);

    const fill = (arr) =>
      monthLabels.map((label) => {
        const found = arr.find((item) => item._id === label);
        return found ? found.count || found.revenue || 0 : 0;
      });

    return {
      applications: fill(applicationsRaw),
      users: fill(usersRaw),
      colleges: fill(collegesRaw),
      payments: fill(paymentsRaw),
      revenue: fill(revenueRaw),
      leads: fill(leadsRaw),
      months: monthLabels,
      generatedAt: new Date(),
    };
  }

  async getDashboardSummary() {
    const [
      usersByRole,
      activeUsers,
      collegesByStatus,
      applicationsByStatus,
      leadsByStatus,
      paymentsByStatus,
      monthlyRevenue,
      totalVisitors,
    ] = await Promise.all([
      User.aggregate([
        { $match: { isDeleted: false } },
        { $group: { _id: "$role", count: { $sum: 1 } } },
      ]),
      User.countDocuments({ isActive: true, isDeleted: false }),
      College.aggregate([
        { $match: { isDeleted: false } },
        { $group: { _id: "$status", count: { $sum: 1 } } },
      ]),
      Application.aggregate([
        { $match: { isDeleted: false } },
        { $group: { _id: "$status", count: { $sum: 1 } } },
      ]),
      Lead.aggregate([
        { $match: { isDeleted: false } },
        { $group: { _id: "$status", count: { $sum: 1 } } },
      ]),
      Payment.aggregate([
        { $match: { isDeleted: false } },
        { $group: { _id: "$status", count: { $sum: 1 } } },
      ]),
      Transaction.aggregate([
        {
          $match: {
            createdAt: {
              $gte: new Date(
                new Date().getFullYear(),
                new Date().getMonth(),
                1,
              ),
            },
            status: "success",
            type: "credit",
          },
        },
        { $group: { _id: null, total: { $sum: "$amount" } } },
      ]),
      mongoose.model('VisitorEvent').distinct('visitorId').catch(() => []),
    ]);

    const toObj = (arr) =>
      arr.reduce((acc, cur) => ({ ...acc, [cur._id]: cur.count }), {});

    const leadsObj = toObj(leadsByStatus);

    const getCount = (statuses) => statuses.reduce((acc, status) => acc + (leadsObj[status] || 0), 0);

    return {
      usersByRole: toObj(usersByRole),
      activeUsers,
      collegesByStatus: toObj(collegesByStatus),
      applicationsByStatus: toObj(applicationsByStatus),
      leadsByStatus: leadsObj,
      paymentsByStatus: toObj(paymentsByStatus),
      monthlyRevenue: monthlyRevenue[0]?.total || 0,
      totalVisitors: totalVisitors.length || 0,
      totalLeads: Object.values(leadsObj).reduce((a, b) => a + b, 0),
      qualifiedLeads: getCount(['qualified', 'counselling', 'interested', 'application_started', 'application_submitted', 'converted']),
      totalApplications: getCount(['application_started', 'application_submitted', 'converted']),
      totalAdmissions: getCount(['converted']),
      generatedAt: new Date(),
    };
  }

  async getSystemHealth() {
    try {
      const [usersCount, collegesCount, studentsCount, paymentsCount] =
        await Promise.all([
          User.countDocuments({}),
          College.countDocuments({}),
          Student.countDocuments({}),
          Payment.countDocuments({}),
        ]);

      return {
        status: "healthy",
        database: "connected",
        records: {
          users: usersCount,
          colleges: collegesCount,
          students: studentsCount,
          payments: paymentsCount,
        },
        uptime: process.uptime(),
        timestamp: new Date(),
      };
    } catch (error) {
      return {
        status: "unhealthy",
        database: "disconnected",
        error: error.message,
        uptime: process.uptime(),
        timestamp: new Date(),
      };
    }
  }

  // ════════════════════════════════════════════
  // SECTION: COLLEGE COURSES (Super Admin)
  // ════════════════════════════════════════════

  async getCollegeCourses(collegeId) {
    if (!mongoose.Types.ObjectId.isValid(collegeId)) {
      throw { message: "Invalid college ID.", statusCode: 400 };
    }
    const college = await College.findOne({ _id: collegeId, isDeleted: false })
      .select("_id name courses")
      .lean();
    if (!college) throw { message: "College not found.", statusCode: 404 };
    return {
      collegeId: college._id,
      collegeName: college.name,
      totalCourses: college.courses.length,
      courses: college.courses,
    };
  }

  async addCourseToCollege(collegeId, courseData) {
    if (!mongoose.Types.ObjectId.isValid(collegeId)) {
      throw { message: "Invalid college ID.", statusCode: 400 };
    }
    const {
      name,
      duration,
      fees,
      minFees,
      maxFees,
      seats,
      eligibility,
      mode,
      entranceExams,
      specializations,
      studyMode,
      highlights,
    } = courseData;
    if (!name || !name.trim())
      throw { message: "Course name is required.", statusCode: 400 };

    const college = await College.findOne({ _id: collegeId, isDeleted: false });
    if (!college) throw { message: "College not found.", statusCode: 404 };

    const exists = college.courses.some(
      (c) => c.name.toLowerCase() === name.trim().toLowerCase(),
    );
    if (exists)
      throw {
        message: `Course "${name}" already exists in this college.`,
        statusCode: 409,
      };

    const newCourse = {
      name: name.trim(),
      duration: duration || "",
      fees: parseFloat(fees) || 0,
      minFees: parseFloat(minFees) || 0,
      maxFees: parseFloat(maxFees) || 0,
      seats: parseInt(seats) || 0,
      eligibility: eligibility || "",
      mode: mode || "full_time",
      entranceExams: entranceExams || [],
      specializations: specializations || [],
      studyMode: studyMode || "",
      highlights: highlights || [],
    };
    college.courses.push(newCourse);
    await college.save();
    emitGlobalDashboardUpdate("college-course-added", { collegeId });
    return {
      message: `Course "${name}" added successfully.`,
      course: college.courses[college.courses.length - 1],
      totalCourses: college.courses.length,
    };
  }

  async updateCollegeCourse(collegeId, courseIndex, updateData) {
    if (!mongoose.Types.ObjectId.isValid(collegeId)) {
      throw { message: "Invalid college ID.", statusCode: 400 };
    }
    const idx = parseInt(courseIndex);
    if (isNaN(idx) || idx < 0)
      throw { message: "Invalid course index.", statusCode: 400 };

    const college = await College.findOne({ _id: collegeId, isDeleted: false });
    if (!college) throw { message: "College not found.", statusCode: 404 };
    if (idx >= college.courses.length) {
      throw {
        message: `Course at index ${idx} does not exist.`,
        statusCode: 404,
      };
    }

    const allowedFields = [
      "name",
      "duration",
      "fees",
      "minFees",
      "maxFees",
      "seats",
      "eligibility",
      "mode",
      "entranceExams",
      "specializations",
      "studyMode",
      "highlights",
    ];
    allowedFields.forEach((field) => {
      if (updateData[field] !== undefined)
        college.courses[idx][field] = updateData[field];
    });
    college.markModified("courses");
    await college.save();
    emitGlobalDashboardUpdate("college-course-updated", { collegeId });
    return {
      message: "Course updated successfully.",
      course: college.courses[idx],
      courseIndex: idx,
    };
  }

  async deleteCollegeCourse(collegeId, courseIndex) {
    if (!mongoose.Types.ObjectId.isValid(collegeId)) {
      throw { message: "Invalid college ID.", statusCode: 400 };
    }
    const idx = parseInt(courseIndex);
    if (isNaN(idx) || idx < 0)
      throw { message: "Invalid course index.", statusCode: 400 };

    const college = await College.findOne({ _id: collegeId, isDeleted: false });
    if (!college) throw { message: "College not found.", statusCode: 404 };
    if (idx >= college.courses.length) {
      throw {
        message: `Course at index ${idx} does not exist.`,
        statusCode: 404,
      };
    }

    const deletedCourseName = college.courses[idx].name;
    college.courses.splice(idx, 1);
    college.markModified("courses");
    await college.save();
    emitGlobalDashboardUpdate("college-course-deleted", { collegeId });
    return {
      message: `Course "${deletedCourseName}" deleted successfully.`,
      totalCourses: college.courses.length,
    };
  }

  // ════════════════════════════════════════════
  // SECTION: COLLEGE APPROVAL REQUESTS (Super Admin)
  // ════════════════════════════════════════════

  async getCollegeApprovalRequests(queryParams) {
    const {
      page = 1,
      limit = 10,
      search,
      sort = "-createdAt",
      status = "pending",
    } = queryParams;
    const skip = (Number(page) - 1) * Number(limit);
    const baseQuery = { isDeleted: false };

    // Allow filtering by any approval-relevant status, default to pending
    if (status) baseQuery.status = status;

    if (search) {
      const regex = new RegExp(search, "i");
      baseQuery.$or = [
        { name: regex },
        { email: regex },
        { "location.city": regex },
      ];
    }

    const [colleges, total] = await Promise.all([
      College.find(baseQuery)
        .populate("createdBy", "name email phone")
        .sort(sort)
        .skip(skip)
        .limit(Number(limit))
        .lean(),
      College.countDocuments(baseQuery),
    ]);
    return {
      data: colleges,
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / Number(limit)),
    };
  }

  async approveCollegeRequest(collegeId) {
    if (!mongoose.Types.ObjectId.isValid(collegeId)) {
      throw { message: "Invalid college ID.", statusCode: 400 };
    }
    const college = await College.findOneAndUpdate(
      { _id: collegeId, isDeleted: false },
      {
        $set: { status: "approved", isVerified: true, approvedAt: new Date() },
      },
      { new: true },
    )
      .populate("createdBy", "name email")
      .lean();
    if (!college) throw { message: "College not found.", statusCode: 404 };

    // Activate the college's user account
    if (college.createdBy?._id) {
      await User.findByIdAndUpdate(college.createdBy._id, {
        isActive: true,
        isVerified: true,
      });
    }
    emitGlobalDashboardUpdate("college-approved", { collegeId });
    return college;
  }

  async rejectCollegeRequest(collegeId, reason) {
    if (!mongoose.Types.ObjectId.isValid(collegeId)) {
      throw { message: "Invalid college ID.", statusCode: 400 };
    }
    if (!reason || !reason.trim()) {
      throw { message: "Rejection reason is required.", statusCode: 400 };
    }
    const college = await College.findOneAndUpdate(
      { _id: collegeId, isDeleted: false },
      {
        $set: {
          status: "rejected",
          isVerified: false,
          rejectedReason: reason.trim(),
        },
      },
      { new: true },
    )
      .populate("createdBy", "name email")
      .lean();
    if (!college) throw { message: "College not found.", statusCode: 404 };

    // Deactivate the college's user account
    if (college.createdBy?._id) {
      await User.findByIdAndUpdate(college.createdBy._id, { isActive: false });
    }
    emitGlobalDashboardUpdate("college-rejected", { collegeId });
    return college;
  }

  // class stays OPEN — future sections close here
}
module.exports = new SuperAdminService();
