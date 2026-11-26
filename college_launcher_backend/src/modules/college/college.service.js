// src/modules/college/college.service.js
const mongoose = require('mongoose')
const User = require('../../database/models/User')
const College = require('../../database/models/College')
const Application = require('../../database/models/Application')
const Student = require('../../database/models/Student')
const Lead = require('../../database/models/Lead')
const Invoice = require('../../database/models/Invoice')
const Payment = require('../../database/models/Payment')
const Notification = require('../../database/models/Notification')
const CollegeDraft = require('../../database/models/CollegeDraft')
const { AuditLog, AUDIT_ACTIONS, AUDIT_TYPES } = require('../../database/models/AuditLog')
const { applyPaginationAndFilter, paginatedResponse } = require('../../common/utils/pagination')
const { isValidObjectId } = require('../../common/utils/helpers')
const { ROLES } = require('../../config/constants')

class CollegeService {
  // ── PRIVATE HELPER ─────────────────────────────────────────────────────────────
  async getCollegeByUser(userId) {
    const college = await College.findOne({
      createdBy: userId,
      isDeleted: false
    })
    if (!college) {
      throw { message: 'College profile not found. Contact admin.', statusCode: 404 }
    }
    return college
  }

  async requireApproved(userId) {
    const college = await this.getCollegeByUser(userId)
    if (college.status !== 'approved') {
      throw {
        message: 'Your college is not yet approved. Please wait for admin approval.',
        statusCode: 403
      }
    }
    return college
  }

  // ── SECTION 1: PROFILE ───────────────────────────────────────────────────────
  // ── SETUP: Naya College Profile Banana (Pehli Baar) ────────────────────────
  async setupCollegeProfile(userId, profileData) {
    // Check karo — kya already college exist karta hai is user ke liye
    const existing = await College.findOne({ createdBy: userId, isDeleted: false })
    if (existing) {
      throw {
        message: 'College profile already exists. Use update profile instead.',
        statusCode: 409
      }
    }

    const { name, type, email, phone, website, description,
      establishedYear, affiliatedUniversity, location } = profileData

    if (!name || !name.trim()) {
      throw { message: 'College name is required.', statusCode: 400 }
    }

    // Slug generate karo from name
    const baseSlug = name.toLowerCase().trim()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
    // Unique banao agar same slug exist kare
    let slug = baseSlug
    const slugExists = await College.findOne({ slug, isDeleted: false })
    if (slugExists) slug = `${baseSlug}-${Date.now().toString().slice(-4)}`

    const college = await College.create({
      name: name.trim(),
      slug,
      type: type || 'private',
      email: email || '',
      phone: phone || '',
      website: website || '',
      description: description || '',
      establishedYear: establishedYear || null,
      affiliatedUniversity: affiliatedUniversity || '',
      location: {
        street: location?.street || '',
        city: location?.city || '',
        state: location?.state || '',
        country: location?.country || 'India',
        pincode: location?.pincode || ''
      },
      status: 'pending',   // Admin approve karega
      createdBy: userId
    })

    // Delete draft after successful creation
    try {
      await CollegeDraft.deleteOne({ userId, collegeId: null })
    } catch (draftErr) { /* ignore */ }

    return {
      message: 'College profile created successfully. Waiting for admin approval.',
      college: {
        _id: college._id,
        name: college.name,
        slug: college.slug,
        status: college.status
      }
    }
  }

  async getMyProfile(userId, college = null) {
    // Middleware se college pehle se aata hai — extra DB call nahi karni
    if (college) {
      await college.populate('createdBy', 'name email phone')
      return college
    }
    const found = await College.findOne({ createdBy: userId, isDeleted: false })
      .populate('createdBy', 'name email phone')
    if (!found) throw { message: 'College profile not found.', statusCode: 404 }
    return found
  }

  async updateMyProfile(userId, updateData, college = null) {
    const allowedFields = [
      'name', 'email', 'phone', 'website', 'description',
      'type', 'establishedYear', 'affiliatedUniversity',
      'accreditation', 'location', 'facilities',
      'ranking', 'nirfRanking', 'placementPercentage',
      'averagePackage', 'topRecruiters'
    ]
    const updates = {}
    allowedFields.forEach(field => {
      if (updateData[field] !== undefined) updates[field] = updateData[field]
    })
    const filter = college
      ? { _id: college._id, isDeleted: false }         // middleware se aaya
      : { createdBy: userId, isDeleted: false }          // fallback
    const updated = await College.findOneAndUpdate(
      filter,
      { $set: updates },
      { new: true, runValidators: true }
    ).populate('createdBy', 'name email phone')
    if (!updated) throw { message: 'College profile not found.', statusCode: 404 }

    // Delete draft after successful update
    try {
      await CollegeDraft.deleteOne({ userId, collegeId: updated._id })
    } catch (draftErr) { /* ignore */ }

    try {
      await AuditLog.create({
        userId, action: AUDIT_ACTIONS.UPDATED, type: AUDIT_TYPES.COLLEGES,
        metadata: { updatedFields: Object.keys(updates) }, ipAddress: 'system'
      })
    } catch (e) { }
    return updated
  }

  async uploadLogo(userId, fileUrl) {
    if (!fileUrl) throw { message: 'File URL is required.', statusCode: 400 }
    const college = await College.findOneAndUpdate(
      { createdBy: userId, isDeleted: false },
      { logo: fileUrl },
      { new: true }
    )
    if (!college) throw { message: 'College not found.', statusCode: 404 }
    return { logo: college.logo, message: 'Logo updated successfully.' }
  }

  async uploadBanner(userId, fileUrl) {
    if (!fileUrl) throw { message: 'File URL is required.', statusCode: 400 }
    const college = await College.findOneAndUpdate(
      { createdBy: userId, isDeleted: false },
      { bannerImage: fileUrl },
      { new: true }
    )
    if (!college) throw { message: 'College not found.', statusCode: 404 }
    return { bannerImage: college.bannerImage, message: 'Banner updated successfully.' }
  }

  // ── SECTION 2: DASHBOARD ─────────────────────────────────────────────────────
  async getMyDashboard(userId, college = null) {
    if (!college) college = await this.getCollegeByUser(userId)
    const now = new Date()
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
    const [
      totalApplications, pendingApplications, approvedApplications,
      thisMonthApplications, totalLeads, convertedLeads,
      totalInvoices, pendingInvoicesAmount
    ] = await Promise.all([
      Application.countDocuments({ collegeId: college._id, isDeleted: false }),
      Application.countDocuments({ collegeId: college._id, status: 'pending', isDeleted: false }),
      Application.countDocuments({
        collegeId: college._id,
        status: { $in: ['approved', 'admitted', 'enrolled'] }, isDeleted: false
      }),
      Application.countDocuments({
        collegeId: college._id, isDeleted: false,
        createdAt: { $gte: startOfMonth }
      }),
      Lead.countDocuments({ collegeInterest: college._id, isDeleted: false }),
      Lead.countDocuments({ collegeInterest: college._id, status: 'converted', isDeleted: false }),
      Invoice.countDocuments({ userId: college.createdBy, isDeleted: false }),
      Invoice.aggregate([
        {
          $match: { userId: college.createdBy, status: { $in: ['pending', 'unpaid'] }, isDeleted: false }
        },
        { $group: { _id: null, total: { $sum: '$total' } } }
      ])
    ])
    // Recent applications (last 5)
    const recentApplications = await Application.find({ collegeId: college._id, isDeleted: false })
      .populate({ path: 'studentId', populate: { path: 'userId', select: 'name email avatar' } })
      .sort({ createdAt: -1 })
      .limit(5)
      .select('course status createdAt studentId')
    // Contract status
    const contractStatus = college.contractEndDate
      ? {
        active: new Date(college.contractEndDate) >= now,
        daysLeft: Math.ceil((new Date(college.contractEndDate) - now) / (1000 * 60 * 60 * 24))
      }
      : { active: false, daysLeft: null }
    return {
      college: {
        _id: college._id,
        name: college.name,
        logo: college.logo,
        status: college.status,
        totalCourses: college.courses.length,
        ranking: college.ranking,
        placementPercentage: college.placementPercentage
      },
      stats: {
        applications: {
          total: totalApplications, pending: pendingApplications,
          approved: approvedApplications, thisMonth: thisMonthApplications
        },
        leads: {
          total: totalLeads, converted: convertedLeads,
          conversionRate: totalLeads > 0 ? Math.round((convertedLeads / totalLeads) * 100 * 100) / 100 : 0
        },
        invoices: {
          total: totalInvoices,
          pendingAmount: pendingInvoicesAmount[0]?.total || 0
        }
      },
      contract: contractStatus,
      recentApplications: recentApplications.map(app => ({
        _id: app._id,
        course: app.course,
        status: app.status,
        student: app.studentId?.userId
          ? { name: app.studentId.userId.name, avatar: app.studentId.userId.avatar }
          : null,
        createdAt: app.createdAt
      }))
    }
  }

  // ── SECTION 3: APPLICATIONS ──────────────────────────────────────────────────
  async getApplications(userId, page = 1, limit = 10, filters = {}) {
    const college = await this.getCollegeByUser(userId)
    if (college.status !== 'approved') {
      throw { message: 'College must be approved to access applications.', statusCode: 403 }
    }
    const query = { collegeId: college._id, isDeleted: false }
    if (filters.status) query.status = filters.status
    if (filters.course) query.course = { $regex: filters.course, $options: 'i' }
    const skip = (page - 1) * limit
    const [applications, total] = await Promise.all([
      Application.find(query)
        .populate({ path: 'studentId', populate: { path: 'userId', select: 'name email phone' } })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Application.countDocuments(query)
    ])
    return { applications, total }
  }

  async updateApplicationStatus(userId, applicationId, status) {
    const college = await this.getCollegeByUser(userId)
    if (college.status !== 'approved') {
      throw { message: 'College must be approved to update applications.', statusCode: 403 }
    }
    const allowedStatuses = ['reviewed', 'approved', 'rejected', 'admitted']
    if (!allowedStatuses.includes(status)) {
      throw { message: 'Invalid status. Allowed: reviewed, approved, rejected, admitted', statusCode: 400 }
    }
    const application = await Application.findOneAndUpdate(
      { _id: applicationId, collegeId: college._id, isDeleted: false },
      {
        $set: { status },
        $push: { statusHistory: { status, updatedAt: new Date(), updatedBy: userId } }
      },
      { new: true }
    ).lean()
    if (!application) throw { message: 'Application not found.', statusCode: 404 }
    return application
  }

  // ── SECTION 4: STUDENTS ───────────────────────────────────────────────────────
  async getStudents(userId, page = 1, limit = 10) {
    const college = await this.getCollegeByUser(userId)
    if (college.status !== 'approved') {
      throw { message: 'College must be approved to access students.', statusCode: 403 }
    }
    const skip = (page - 1) * limit
    const [applications, total] = await Promise.all([
      Application.find({ collegeId: college._id, isDeleted: false })
        .populate({ path: 'studentId', populate: { path: 'userId', select: 'name email phone' } })
        .skip(skip)
        .limit(limit)
        .lean(),
      Application.countDocuments({ collegeId: college._id, isDeleted: false })
    ])
    return { students: applications, total }
  }

  // ── SECTION 5: COURSE CRUD ───────────────────────────────────────────────────
  async getMyCourses(userId, college = null) {
    if (!college) college = await this.getCollegeByUser(userId)
    return {
      collegeId: college._id,
      collegeName: college.name,
      totalCourses: college.courses.length,
      courses: college.courses
    }
  }

  async addCourse(userId, courseData, college = null) {
    const { name, duration, fees, seats, eligibility, mode, entranceExams } = courseData
    if (!name) throw { message: 'Course name is required.', statusCode: 400 }
    if (!fees && fees !== 0) throw { message: 'Course fees are required.', statusCode: 400 }
    if (!college) {
      college = await College.findOne({ createdBy: userId, isDeleted: false })
      if (!college) throw { message: 'College not found.', statusCode: 404 }
    }
    const exists = college.courses.some(c => c.name.toLowerCase() === name.toLowerCase())
    if (exists) throw { message: `Course "${name}" already exists.`, statusCode: 409 }
    const newCourse = {
      name: name.trim(),
      duration: duration || '',
      fees: parseFloat(fees) || 0,
      seats: parseInt(seats) || 0,
      eligibility: eligibility || '',
      mode: mode || 'full_time',
      entranceExams: entranceExams || []
    }
    college.courses.push(newCourse)
    await college.save()
    return {
      message: `Course "${name}" added successfully.`,
      course: college.courses[college.courses.length - 1],
      totalCourses: college.courses.length
    }
  }

  async updateCourse(userId, courseIndex, updateData, college = null) {
    const idx = parseInt(courseIndex)
    if (isNaN(idx) || idx < 0) throw { message: 'Invalid course index.', statusCode: 400 }
    if (!college) {
      college = await College.findOne({ createdBy: userId, isDeleted: false })
      if (!college) throw { message: 'College not found.', statusCode: 404 }
    }
    if (idx >= college.courses.length) {
      throw { message: `Course at index ${idx} does not exist.`, statusCode: 404 }
    }
    const allowedCourseFields = ['name', 'duration', 'fees', 'seats', 'eligibility', 'mode', 'entranceExams']
    allowedCourseFields.forEach(field => {
      if (updateData[field] !== undefined) {
        college.courses[idx][field] = updateData[field]
      }
    })
    college.markModified('courses')
    await college.save()
    return {
      message: 'Course updated successfully.',
      course: college.courses[idx],
      courseIndex: idx
    }
  }

  async deleteCourse(userId, courseIndex, college = null) {
    const idx = parseInt(courseIndex)
    if (isNaN(idx) || idx < 0) throw { message: 'Invalid course index.', statusCode: 400 }
    if (!college) {
      college = await College.findOne({ createdBy: userId, isDeleted: false })
      if (!college) throw { message: 'College not found.', statusCode: 404 }
    }
    if (idx >= college.courses.length) {
      throw { message: `Course at index ${idx} does not exist.`, statusCode: 404 }
    }
    const deletedCourseName = college.courses[idx].name
    college.courses.splice(idx, 1)
    college.markModified('courses')
    await college.save()
    return {
      message: `Course "${deletedCourseName}" removed successfully.`,
      totalCourses: college.courses.length
    }
  }

  // ── SECTION 3: APPLICATION MANAGEMENT ───────────────────────────────────────
  async getIncomingApplications(userId, queryParams, college = null) {
    if (!college) college = await this.requireApproved(userId)
    const baseQuery = {
      collegeId: college._id,
      isDeleted: false
    }
    if (queryParams.status) baseQuery.status = queryParams.status
    if (queryParams.course) {
      baseQuery.course = new RegExp(queryParams.course, 'i')
    }
    if (queryParams.search) {
      const matchingUsers = await User.find({
        $or: [
          { name: new RegExp(queryParams.search, 'i') },
          { email: new RegExp(queryParams.search, 'i') }
        ]
      }).select('_id')
      const matchingStudents = await Student.find({
        userId: { $in: matchingUsers.map(u => u._id) }
      }).select('_id')
      baseQuery.studentId = { $in: matchingStudents.map(s => s._id) }
    }
    if (queryParams.startDate || queryParams.endDate) {
      baseQuery.createdAt = {}
      if (queryParams.startDate) baseQuery.createdAt.$gte = new Date(queryParams.startDate)
      if (queryParams.endDate) baseQuery.createdAt.$lte = new Date(queryParams.endDate)
    }
    const { filter, skip, limit, sort } = applyPaginationAndFilter(baseQuery, queryParams)
    const [applications, total] = await Promise.all([
      Application.find(filter)
        .populate({
          path: 'studentId',
          populate: { path: 'userId', select: 'name email phone avatar' }
        })
        .populate('assignedCounselor', 'name email')
        .sort(sort)
        .skip(skip)
        .limit(limit),
      Application.countDocuments(filter)
    ])
    const formatted = applications.map(app => {
      const appObj = app.toObject()
      if (appObj.studentId && appObj.studentId.userId) {
        appObj.student = {
          _id: appObj.studentId._id,
          name: appObj.studentId.userId.name,
          email: appObj.studentId.userId.email,
          phone: appObj.studentId.userId.phone,
          avatar: appObj.studentId.userId.avatar,
          academicDetails: appObj.studentId.academicDetails,
          preferences: appObj.studentId.preferences
        }
      }
      return appObj
    })
    let summary = null
    if (!queryParams.page || queryParams.page === '1') {
      const [totalApps, pendingApps, reviewedApps, approvedApps, rejectedApps, admittedApps] =
        await Promise.all([
          Application.countDocuments({ collegeId: college._id, isDeleted: false }),
          Application.countDocuments({ collegeId: college._id, status: 'pending', isDeleted: false }),
          Application.countDocuments({ collegeId: college._id, status: 'reviewed', isDeleted: false }),
          Application.countDocuments({ collegeId: college._id, status: 'approved', isDeleted: false }),
          Application.countDocuments({ collegeId: college._id, status: 'rejected', isDeleted: false }),
          Application.countDocuments({ collegeId: college._id, status: 'admitted', isDeleted: false })
        ])
      summary = {
        total: totalApps, pending: pendingApps, reviewed: reviewedApps,
        approved: approvedApps, rejected: rejectedApps, admitted: admittedApps
      }
    }
    const result = paginatedResponse(formatted, total, queryParams.page, queryParams.limit)
    if (summary) result.summary = summary
    return result
  }

  async getApplicationDetail(userId, applicationId, college = null) {
    if (!isValidObjectId(applicationId)) {
      throw { message: 'Invalid application ID.', statusCode: 400 }
    }
    if (!college) college = await this.getCollegeByUser(userId)
    const application = await Application.findOne({
      _id: applicationId,
      collegeId: college._id,
      isDeleted: false
    })
      .populate({
        path: 'studentId',
        populate: { path: 'userId', select: 'name email phone avatar kycStatus isVerified' }
      })
      .populate('assignedCounselor', 'name email phone')
      .populate('statusHistory.updatedBy', 'name role')
    if (!application) {
      throw { message: 'Application not found.', statusCode: 404 }
    }
    const appObj = application.toObject()
    if (appObj.studentId?.userId) {
      appObj.student = {
        _id: appObj.studentId._id,
        name: appObj.studentId.userId.name,
        email: appObj.studentId.userId.email,
        phone: appObj.studentId.userId.phone,
        avatar: appObj.studentId.userId.avatar,
        kycStatus: appObj.studentId.userId.kycStatus,
        isVerified: appObj.studentId.userId.isVerified,
        academicDetails: appObj.studentId.academicDetails,
        preferences: appObj.studentId.preferences,
        address: appObj.studentId.address
      }
    }
    return appObj
  }

  async updateApplicationDecision(userId, applicationId, status, remarks, college = null) {
    if (!isValidObjectId(applicationId)) {
      throw { message: 'Invalid application ID.', statusCode: 400 }
    }
    const allowedStatuses = ['reviewed', 'approved', 'rejected', 'admitted']
    if (!allowedStatuses.includes(status)) {
      throw {
        message: `Invalid status. College can set: ${allowedStatuses.join(', ')}`,
        statusCode: 400
      }
    }
    if (!college) college = await this.getCollegeByUser(userId)
    const application = await Application.findOne({
      _id: applicationId,
      collegeId: college._id,
      isDeleted: false
    })
    if (!application) throw { message: 'Application not found.', statusCode: 404 }
    const statusOrder = { pending: 0, reviewed: 1, approved: 2, rejected: 2, admitted: 3 }
    if (statusOrder[status] < statusOrder[application.status] && application.status !== 'rejected') {
      throw {
        message: `Cannot change status from "${application.status}" back to "${status}".`,
        statusCode: 422
      }
    }
    application.status = status
    application.statusHistory.push({
      status,
      updatedAt: new Date(),
      updatedBy: userId,
      remarks: remarks || ''
    })
    await application.save()
    const studentProfile = await Student.findById(application.studentId)
    const studentUser = studentProfile ? await User.findById(studentProfile.userId).select('name email') : null
    try {
      if (studentProfile) {
        await Notification.create({
          userId: studentProfile.userId,
          title: `Application ${status.charAt(0).toUpperCase() + status.slice(1)}`,
          message: `Your application to ${college.name} for ${application.course} has been ${status}.${remarks ? ' Remarks: ' + remarks : ''}`,
          type: 'application',
          metadata: { applicationId: application._id, collegeId: college._id, status }
        })
        if (global.io) {
          global.io.to('user:' + studentProfile.userId.toString()).emit('application_updated', {
            applicationId: application._id,
            status,
            collegeName: college.name,
            course: application.course,
            message: `Your application status changed to ${status}`
          })
        }
      }
      if (studentProfile?.assignedCounselorId) {
        await Notification.create({
          userId: studentProfile.assignedCounselorId,
          title: `Application ${status.charAt(0).toUpperCase() + status.slice(1)}`,
          message: `Student application to ${college.name} for ${application.course} has been ${status}.`,
          type: 'application',
          isRead: false,
          metadata: { applicationId: application._id, collegeId: college._id, status, studentId: studentProfile._id }
        })
      }
    } catch (e) { /* non-blocking */ }
    try {
      if (studentUser) {
        const emailService = require('../../shared-services/email.service')
        if (emailService && emailService.sendApplicationStatusUpdate) {
          await emailService.sendApplicationStatusUpdate(
            studentUser.email,
            studentUser.name,
            college.name,
            application.course,
            status,
            remarks || ''
          )
        }
      }
    } catch (e) { /* non-blocking */ }
    const updated = await Application.findById(applicationId)
      .populate({ path: 'studentId', populate: { path: 'userId', select: 'name email phone' } })
    return updated
  }

  async getApplicationStats(userId, college = null) {
    if (!college) college = await this.getCollegeByUser(userId)
    const now = new Date()
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
    const [
      total, pending, reviewed, approved, rejected, admitted, enrolled,
      thisMonth, conversionRate
    ] = await Promise.all([
      Application.countDocuments({ collegeId: college._id, isDeleted: false }),
      Application.countDocuments({ collegeId: college._id, status: 'pending', isDeleted: false }),
      Application.countDocuments({ collegeId: college._id, status: 'reviewed', isDeleted: false }),
      Application.countDocuments({ collegeId: college._id, status: 'approved', isDeleted: false }),
      Application.countDocuments({ collegeId: college._id, status: 'rejected', isDeleted: false }),
      Application.countDocuments({ collegeId: college._id, status: 'admitted', isDeleted: false }),
      Application.countDocuments({ collegeId: college._id, status: 'enrolled', isDeleted: false }),
      Application.countDocuments({ collegeId: college._id, createdAt: { $gte: startOfMonth }, isDeleted: false }),
      Application.countDocuments({ collegeId: college._id, status: { $in: ['approved', 'admitted', 'enrolled'] }, isDeleted: false })
    ])
    const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1)
    const monthlyTrend = await Application.aggregate([
      { $match: { collegeId: college._id, isDeleted: false, createdAt: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
          total: { $sum: 1 },
          approved: { $sum: { $cond: [{ $in: ['$status', ['approved', 'admitted', 'enrolled']] }, 1, 0] } }
        }
      },
      { $sort: { _id: 1 } }
    ])
    const courseBreakdown = await Application.aggregate([
      { $match: { collegeId: college._id, isDeleted: false } },
      { $group: { _id: '$course', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 }
    ])
    return {
      counts: { total, pending, reviewed, approved, rejected, admitted, enrolled, thisMonth },
      conversionRate: total > 0 ? Math.round((conversionRate / total) * 100 * 100) / 100 : 0,
      monthlyTrend,
      courseBreakdown: courseBreakdown.map(c => ({ course: c._id, count: c.count }))
    }
  }

  // ── SECTION 4: LEAD DASHBOARD ─────────────────────────────────────────────────────
  async getLeadDashboard(userId, queryParams, college = null) {
    if (!college) college = await this.requireApproved(userId)
    const baseQuery = {
      collegeInterest: college._id,
      isDeleted: false
    }
    if (queryParams.status) baseQuery.status = queryParams.status
    if (queryParams.source) baseQuery.source = queryParams.source
    if (queryParams.startDate || queryParams.endDate) {
      baseQuery.createdAt = {}
      if (queryParams.startDate) baseQuery.createdAt.$gte = new Date(queryParams.startDate)
      if (queryParams.endDate) baseQuery.createdAt.$lte = new Date(queryParams.endDate)
    }
    const { filter, skip, limit, sort } = applyPaginationAndFilter(baseQuery, queryParams)
    const [leads, total] = await Promise.all([
      Lead.find(filter)
        .populate('assignedTo', 'name email role')
        .populate('campaignId', 'name type')
        .sort(sort)
        .skip(skip)
        .limit(limit),
      Lead.countDocuments(filter)
    ])
    const [totalLeads, newLeads, convertedLeads, lostLeads] = await Promise.all([
      Lead.countDocuments({ collegeInterest: college._id, isDeleted: false }),
      Lead.countDocuments({ collegeInterest: college._id, status: 'new', isDeleted: false }),
      Lead.countDocuments({ collegeInterest: college._id, status: 'converted', isDeleted: false }),
      Lead.countDocuments({ collegeInterest: college._id, status: 'lost', isDeleted: false })
    ])
    const sourceBreakdown = await Lead.aggregate([
      { $match: { collegeInterest: college._id, isDeleted: false } },
      { $group: { _id: '$source', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ])
    const sixMonthsAgo = new Date()
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5)
    const monthlyTrend = await Lead.aggregate([
      { $match: { collegeInterest: college._id, isDeleted: false, createdAt: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
          count: { $sum: 1 },
          converted: { $sum: { $cond: [{ $eq: ['$status', 'converted'] }, 1, 0] } }
        }
      },
      { $sort: { _id: 1 } }
    ])
    const result = paginatedResponse(leads, total, queryParams.page, queryParams.limit)
    result.stats = {
      total: totalLeads,
      new: newLeads,
      converted: convertedLeads,
      lost: lostLeads,
      conversionRate: totalLeads > 0 ? Math.round((convertedLeads / totalLeads) * 100 * 100) / 100 : 0
    }
    result.sourceBreakdown = sourceBreakdown.map(s => ({ source: s._id, count: s.count }))
    result.monthlyTrend = monthlyTrend
    return result
  }

  async getLeadStats(userId, college = null) {
    if (!college) college = await this.getCollegeByUser(userId)
    const [total, newL, contacted, qualified, converted, lost] = await Promise.all([
      Lead.countDocuments({ collegeInterest: college._id, isDeleted: false }),
      Lead.countDocuments({ collegeInterest: college._id, status: 'new', isDeleted: false }),
      Lead.countDocuments({ collegeInterest: college._id, status: 'contacted', isDeleted: false }),
      Lead.countDocuments({ collegeInterest: college._id, status: 'qualified', isDeleted: false }),
      Lead.countDocuments({ collegeInterest: college._id, status: 'converted', isDeleted: false }),
      Lead.countDocuments({ collegeInterest: college._id, status: 'lost', isDeleted: false })
    ])
    return {
      total, new: newL, contacted, qualified, converted, lost,
      conversionRate: total > 0 ? Math.round((converted / total) * 100 * 100) / 100 : 0
    }
  }

  // ── SECTION 5: INVOICES ───────────────────────────────────────────────────────────
  async getMyInvoices(userId, queryParams) {
    const college = await this.getCollegeByUser(userId)
    const baseQuery = {
      userId: college.createdBy,
      type: { $in: ['invoice', 'credit_note'] },
      isDeleted: false
    }
    if (queryParams.status) baseQuery.status = queryParams.status
    if (queryParams.startDate || queryParams.endDate) {
      baseQuery.createdAt = {}
      if (queryParams.startDate) baseQuery.createdAt.$gte = new Date(queryParams.startDate)
      if (queryParams.endDate) baseQuery.createdAt.$lte = new Date(queryParams.endDate)
    }
    const { filter, skip, limit, sort } = applyPaginationAndFilter(baseQuery, queryParams)
    const [invoices, total] = await Promise.all([
      Invoice.find(filter).sort(sort).skip(skip).limit(limit),
      Invoice.countDocuments(filter)
    ])
    const formatted = invoices.map(inv => ({
      _id: inv._id,
      invoiceNumber: inv.invoiceNumber,
      type: inv.type,
      subtotal: inv.subtotal,
      tax: inv.tax,
      total: inv.total,
      status: inv.status,
      dueDate: inv.dueDate,
      paidAt: inv.paidAt,
      pdfUrl: inv.pdfUrl || null,
      notes: inv.notes,
      createdAt: inv.createdAt
    }))
    const [totalAmount, paidAmount, pendingAmount] = await Promise.all([
      Invoice.aggregate([
        { $match: { ...baseQuery } },
        { $group: { _id: null, total: { $sum: '$total' } } }
      ]),
      Invoice.aggregate([
        { $match: { ...baseQuery, status: 'paid' } },
        { $group: { _id: null, total: { $sum: '$total' } } }
      ]),
      Invoice.aggregate([
        { $match: { ...baseQuery, status: { $in: ['pending', 'unpaid'] } } },
        { $group: { _id: null, total: { $sum: '$total' } } }
      ])
    ])
    const result = paginatedResponse(formatted, total, queryParams.page, queryParams.limit)
    result.summary = {
      totalAmount: totalAmount[0]?.total || 0,
      paidAmount: paidAmount[0]?.total || 0,
      pendingAmount: pendingAmount[0]?.total || 0
    }
    return result
  }

  async downloadInvoice(userId, invoiceId) {
    if (!isValidObjectId(invoiceId)) throw { message: 'Invalid invoice ID.', statusCode: 400 }
    const college = await this.getCollegeByUser(userId)
    const invoice = await Invoice.findOne({
      _id: invoiceId,
      userId: college.createdBy,
      isDeleted: false
    })
    if (!invoice) throw { message: 'Invoice not found.', statusCode: 404 }
    if (!invoice.pdfUrl && !invoice.pdfS3Key) {
      throw { message: 'PDF not yet generated for this invoice.', statusCode: 404 }
    }
    if (invoice.pdfS3Key) {
      try {
        const uploadService = require('../../shared-services/upload.service')
        const signedUrl = await uploadService.getSignedDownloadUrl(invoice.pdfS3Key, 3600)
        return { downloadUrl: signedUrl, expiresIn: 3600, invoiceNumber: invoice.invoiceNumber }
      } catch (e) {
        // Fall back to pdfUrl
      }
    }
    return {
      downloadUrl: invoice.pdfUrl,
      invoiceNumber: invoice.invoiceNumber,
      expiresIn: null
    }
  }

  // ── SECTION 6: CONTRACT ─────────────────────────────────────────────────────────
  async getMyContract(userId, college = null) {
    if (!college) college = await this.getCollegeByUser(userId)
    const today = new Date()
    const isActive = college.contractEndDate
      ? new Date(college.contractEndDate) >= today
      : false
    const daysUntilExpiry = college.contractEndDate
      ? Math.ceil((new Date(college.contractEndDate) - today) / (1000 * 60 * 60 * 24))
      : null
    return {
      collegeName: college.name,
      contractStartDate: college.contractStartDate || null,
      contractEndDate: college.contractEndDate || null,
      billingCycle: college.billingCycle || null,
      listingFee: college.listingFee || 0,
      status: college.status,
      isContractActive: isActive,
      daysUntilExpiry: daysUntilExpiry,
      needsRenewal: daysUntilExpiry !== null && daysUntilExpiry <= 30,
      renewalWarning: daysUntilExpiry !== null && daysUntilExpiry <= 30
        ? `Contract expires in ${daysUntilExpiry} days. Please contact support to renew.`
        : null
    }
  }

  // ── SECTION 7: BULK COMMUNICATION ■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■
  async sendBulkEmail(userId, emailData, college = null) {
    const { subject, message, recipientType = 'all', applicationIds } = emailData
    if (!subject) throw { message: 'Email subject is required.', statusCode: 400 }
    if (!message) throw { message: 'Email message is required.', statusCode: 400 }
    if (!college) college = await this.requireApproved(userId)
    // Determine recipients
    let recipients = []
    if (recipientType === 'specific' && applicationIds && applicationIds.length > 0) {
      // Send to specific applicants
      const apps = await Application.find({
        _id: { $in: applicationIds },
        collegeId: college._id,
        isDeleted: false
      })
      const studentIds = apps.map(a => a.studentId)
      const students = await Student.find({ _id: { $in: studentIds } })
      const userIds = students.map(s => s.userId)
      const users = await User.find({ _id: { $in: userIds } }).select('name email')
      recipients = users
    } else {
      // Send to all approved/admitted applicants of this college
      const query = recipientType === 'approved'
        ? { collegeId: college._id, status: { $in: ['approved', 'admitted'] }, isDeleted: false }
        : { collegeId: college._id, isDeleted: false }
      const apps = await Application.find(query)
      const studentIds = apps.map(a => a.studentId)
      const students = await Student.find({ _id: { $in: studentIds } })
      const userIds = students.map(s => s.userId)
      const users = await User.find({ _id: { $in: userIds } }).select('name email')
      // Deduplicate by email
      const seen = new Set()
      recipients = users.filter(u => { if (seen.has(u.email)) return false; seen.add(u.email); return true })
    }
    if (recipients.length === 0) {
      throw { message: 'No recipients found.', statusCode: 400 }
    }
    // Send emails (non-blocking per email)
    let sent = 0; let failed = 0
    const emailService = require('../../shared-services/email.service')
    for (const recipient of recipients) {
      try {
        await emailService.sendEmail(
          recipient.email,
          subject,
          `<p>Dear ${recipient.name},</p><p>${message}</p><p>Regards,<br/>${college.name}</p>`
        )
        sent++
      } catch (e) { failed++ }
    }
    return { message: `Email sent to ${sent} recipients.`, sent, failed, total: recipients.length }
  }

  async sendBulkWhatsApp(userId, waData, college = null) {
    const { message, recipientType = 'all', applicationIds } = waData
    if (!message) throw { message: 'WhatsApp message is required.', statusCode: 400 }
    if (!college) college = await this.requireApproved(userId)
    // Determine recipients (same logic as email)
    let recipients = []
    if (recipientType === 'specific' && applicationIds?.length > 0) {
      const apps = await Application.find({
        _id: { $in: applicationIds }, collegeId: college._id, isDeleted: false
      })
      const students = await Student.find({ _id: { $in: apps.map(a => a.studentId) } })
      const users = await User.find({ _id: { $in: students.map(s => s.userId) } }).select('name phone')
      recipients = users
    } else {
      const apps = await Application.find({ collegeId: college._id, isDeleted: false })
      const students = await Student.find({ _id: { $in: apps.map(a => a.studentId) } })
      const users = await User.find({ _id: { $in: students.map(s => s.userId) } }).select('name phone')
      const seen = new Set()
      recipients = users.filter(u => u.phone && (!seen.has(u.phone) && seen.add(u.phone)))
    }
    if (recipients.length === 0) throw { message: 'No recipients found.', statusCode: 400 }
    let sent = 0; let failed = 0
    try {
      const waService = require('../../shared-services/whatsapp.service')
      for (const r of recipients) {
        try {
          await waService.send(r.phone, 'college_bulk_message', { name: r.name },
            `Dear ${r.name}, ${message} - ${college.name}`)
          sent++
        } catch (e) { failed++ }
      }
    } catch (e) { failed = recipients.length }
    return { message: `WhatsApp sent to ${sent} recipients.`, sent, failed, total: recipients.length }
  }

  // ── SUPER ADMIN METHODS ─────────────────────────────────────────────────────
  async getCollegeById(collegeId) {
    if (!mongoose.Types.ObjectId.isValid(collegeId)) {
      throw { message: 'Invalid college ID.', statusCode: 400 }
    }
    const college = await College.findOne({ _id: collegeId, isDeleted: false }).lean()
    if (!college) throw { message: 'College not found.', statusCode: 404 }
    return college
  }

  async getAllColleges(page = 1, limit = 10, filters = {}) {
    const query = { isDeleted: false }
    if (filters.name) query.name = { $regex: filters.name, $options: 'i' }
    if (filters.city) query['location.city'] = { $regex: filters.city, $options: 'i' }
    if (filters.state) query['location.state'] = { $regex: filters.state, $options: 'i' }
    if (filters.isVerified !== undefined) query.isVerified = filters.isVerified
    const skip = (page - 1) * limit
    const [colleges, total] = await Promise.all([
      College.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      College.countDocuments(query)
    ])
    return { colleges, total }
  }

  async createCollege(collegeData) {
    const college = await College.create(collegeData)
    return college
  }

  async updateCollege(collegeId, updateData) {
    if (!mongoose.Types.ObjectId.isValid(collegeId)) {
      throw { message: 'Invalid college ID.', statusCode: 400 }
    }
    const college = await College.findOneAndUpdate(
      { _id: collegeId, isDeleted: false },
      { $set: updateData },
      { new: true, runValidators: true }
    ).lean()
    if (!college) throw { message: 'College not found.', statusCode: 404 }
    return college
  }

  async deleteCollege(collegeId) {
    if (!mongoose.Types.ObjectId.isValid(collegeId)) {
      throw { message: 'Invalid college ID.', statusCode: 400 }
    }
    const college = await College.findOneAndUpdate(
      { _id: collegeId, isDeleted: false },
      { $set: { isDeleted: true, deletedAt: new Date() } },
      { new: true }
    )
    if (!college) throw { message: 'College not found.', statusCode: 404 }
    return college
  }

  async updateVerificationStatus(collegeId, isVerified) {
    if (!mongoose.Types.ObjectId.isValid(collegeId)) {
      throw { message: 'Invalid college ID.', statusCode: 400 }
    }
    const college = await College.findOneAndUpdate(
      { _id: collegeId, isDeleted: false },
      { $set: { isVerified } },
      { new: true }
    ).lean()
    if (!college) throw { message: 'College not found.', statusCode: 404 }
    return college
  }

  async getCollegeApprovalRequests(queryParams) {
    const { page = 1, limit = 10, search, sort = '-createdAt' } = queryParams
    const skip = (page - 1) * limit
    const baseQuery = { status: 'pending', isDeleted: false }
    if (search) {
      const regex = new RegExp(search, 'i')
      baseQuery.$or = [{ name: regex }, { email: regex }]
    }
    const [colleges, total] = await Promise.all([
      College.find(baseQuery)
        .populate('createdBy', 'name email')
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .lean(),
      College.countDocuments(baseQuery)
    ])
    return {
      data: colleges,
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / limit)
    }
  }

  async approveCollegeRequest(collegeId) {
    if (!mongoose.Types.ObjectId.isValid(collegeId)) {
      throw { message: 'Invalid college ID.', statusCode: 400 }
    }
    const college = await College.findOneAndUpdate(
      { _id: collegeId, isDeleted: false },
      { $set: { status: 'approved', approvedAt: new Date() } },
      { new: true }
    ).lean()
    if (!college) throw { message: 'College not found.', statusCode: 404 }
    await User.findByIdAndUpdate(college.createdBy, { isActive: true, isVerified: true })
    return college
  }

  async rejectCollegeRequest(collegeId, reason) {
    if (!mongoose.Types.ObjectId.isValid(collegeId)) {
      throw { message: 'Invalid college ID.', statusCode: 400 }
    }
    if (!reason || !reason.trim()) {
      throw { message: 'Rejection reason is required.', statusCode: 400 }
    }
    const college = await College.findOneAndUpdate(
      { _id: collegeId, isDeleted: false },
      { $set: { status: 'rejected', rejectedReason: reason.trim() } },
      { new: true }
    ).lean()
    if (!college) throw { message: 'College not found.', statusCode: 404 }
    await User.findByIdAndUpdate(college.createdBy, { isActive: false })
    return college
  }
  // ── SECTION 9: NOTIFICATIONS ■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■
  async getMyNotifications(userId, queryParams) {
    const baseQuery = { userId, isDeleted: false }
    if (queryParams.status === 'unread') baseQuery.isRead = false
    if (queryParams.status === 'read') baseQuery.isRead = true
    if (queryParams.type) baseQuery.type = queryParams.type
    const { filter, skip, limit, sort } = applyPaginationAndFilter(baseQuery, queryParams)
    if (!queryParams.sortBy) { filter._sort = { createdAt: -1 } }
    const [notifications, total] = await Promise.all([
      Notification.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
      Notification.countDocuments(filter)
    ])
    const unreadCount = await Notification.countDocuments({ userId, isRead: false, isDeleted: false })
    const result = paginatedResponse(notifications, total, queryParams.page, queryParams.limit)
    result.unreadCount = unreadCount
    return result
  }

  async markNotificationRead(userId, notificationId) {
    if (!isValidObjectId(notificationId)) throw { message: 'Invalid notification ID.', statusCode: 400 }
    const notification = await Notification.findOneAndUpdate(
      { _id: notificationId, userId },
      { isRead: true, readAt: new Date() },
      { new: true }
    )
    if (!notification) throw { message: 'Notification not found.', statusCode: 404 }
    return notification
  }

  async markAllNotificationsRead(userId) {
    await Notification.updateMany(
      { userId, isRead: false, isDeleted: false },
      { isRead: true, readAt: new Date() }
    )
    return { message: 'All notifications marked as read.' }
  }

  async getMyCollegesList(userId) {
    const colleges = await College.find({ createdBy: userId, isDeleted: false });
    return colleges;
  }

  async updateProfileById(userId, collegeId, updateData) {
    if (!mongoose.Types.ObjectId.isValid(collegeId)) {
      throw { message: 'Invalid college ID.', statusCode: 400 }
    }
    const allowedFields = [
      'name', 'email', 'phone', 'website', 'description',
      'type', 'establishedYear', 'affiliatedUniversity',
      'accreditation', 'location', 'facilities',
      'ranking', 'nirfRanking', 'placementPercentage',
      'averagePackage', 'topRecruiters'
    ]
    const updates = {}
    allowedFields.forEach(field => {
      if (updateData[field] !== undefined) updates[field] = updateData[field]
    })
    const updated = await College.findOneAndUpdate(
      { _id: collegeId, createdBy: userId, isDeleted: false },
      { $set: updates },
      { new: true, runValidators: true }
    ).populate('createdBy', 'name email phone')
    if (!updated) throw { message: 'College profile not found or access denied.', statusCode: 404 }

    // Delete draft after successful update
    try {
      await CollegeDraft.deleteOne({ userId, collegeId: updated._id })
    } catch (draftErr) { /* ignore */ }

    return updated
  }

  async deleteCollegeProfile(userId, collegeId) {
    if (!mongoose.Types.ObjectId.isValid(collegeId)) {
      throw { message: 'Invalid college ID.', statusCode: 400 }
    }
    const college = await College.findOneAndUpdate(
      { _id: collegeId, createdBy: userId, isDeleted: false },
      { isDeleted: true, deletedAt: new Date() },
      { new: true }
    );
    if (!college) {
      throw { message: 'College profile not found or already deleted.', statusCode: 404 };
    }
    // Also clear collegeId from user if it matches
    await User.findByIdAndUpdate(userId, { $unset: { collegeId: '' } });
    return { message: 'College profile deleted successfully.' };
  }

  // ── DRAFT METHODS ──────────────────────────────────────────────────────────────
  async saveCollegeDraft(userId, collegeId, formData) {
    const query = {
      userId,
      collegeId: collegeId && mongoose.Types.ObjectId.isValid(collegeId) ? new mongoose.Types.ObjectId(collegeId) : null
    }
    const update = {
      formData,
      lastSavedAt: new Date()
    }
    const draft = await CollegeDraft.findOneAndUpdate(
      query,
      { $set: update },
      { upsert: true, new: true, runValidators: true }
    )
    return draft
  }

  async getCollegeDraft(userId, collegeId) {
    const query = {
      userId,
      collegeId: collegeId && mongoose.Types.ObjectId.isValid(collegeId) ? new mongoose.Types.ObjectId(collegeId) : null
    }
    const draft = await CollegeDraft.findOne(query)
    return draft
  }

  async deleteCollegeDraft(userId, collegeId) {
    const query = {
      userId,
      collegeId: collegeId && mongoose.Types.ObjectId.isValid(collegeId) ? new mongoose.Types.ObjectId(collegeId) : null
    }
    await CollegeDraft.deleteOne(query)
    return { message: 'Draft deleted successfully.' }
  }
}

module.exports = new CollegeService()