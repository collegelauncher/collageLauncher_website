// src/modules/counselor/counselor.service.js
const mongoose = require('mongoose')
const User = require('../../database/models/User')
const Student = require('../../database/models/Student')
const College = require('../../database/models/College')
const Application = require('../../database/models/Application')
const Lead = require('../../database/models/Lead')
const Ticket = require('../../database/models/Ticket')
const Notification = require('../../database/models/Notification')
const { AuditLog, AUDIT_ACTIONS, AUDIT_TYPES } = require('../../database/models/AuditLog')
const { applyPaginationAndFilter, paginatedResponse } = require('../../common/utils/pagination')
const { isValidObjectId } = require('../../common/utils/helpers')
const { ROLES } = require('../../config/constants')

class CounselorService {
  // ■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■
  // SECTION 1: MY PROFILE
  // ■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■
  async getMyProfile(counselorId) {
    const counselor = await User.findById(counselorId)
      .select('-password -refreshToken -refreshTokenExpires')
    if (!counselor) throw { message: 'Counselor profile not found.', statusCode: 404 }
    if (counselor.role !== ROLES.COUNSELOR)
      throw { message: 'Unauthorized access.', statusCode: 403 }

    const [totalStudents, totalLeads, totalApplications] = await Promise.all([
      Student.countDocuments({ assignedCounselorId: counselorId, isDeleted: { $ne: true } }),
      Lead.countDocuments({ assignedTo: counselorId, isDeleted: { $ne: true } }),
      Application.countDocuments({
        studentId: { $in: (await Student.find({
          assignedCounselorId: counselorId, isDeleted: { $ne: true }
        }).select('_id')).map(s => s._id) },
        isDeleted: { $ne: true }
      })
    ])

    return {
      profile: counselor,
      stats: { totalStudents, totalLeads, totalApplications }
    }
  }

  async updateMyProfile(counselorId, updateData) {
    const allowed = ['bio', 'region', 'specialization', 'experience', 'phone']
    const updates = {}
    allowed.forEach(f => { if (updateData[f] !== undefined) updates[f] = updateData[f] })
    const updated = await User.findByIdAndUpdate(
      counselorId,
      { $set: updates },
      { new: true, runValidators: true }
    ).select('-password -refreshToken -refreshTokenExpires')
    if (!updated) throw { message: 'Counselor not found.', statusCode: 404 }
    return updated
  }

  // ■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■
  // SECTION 2: ASSIGNED STUDENTS
  // ■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■
  async getMyStudents(counselorId, queryParams = {}) {
    const baseQuery = {
      assignedCounselorId: counselorId,
      isDeleted: { $ne: true }
    }

    if (queryParams.search) {
      const matchUsers = await User.find({
        $or: [
          { name: new RegExp(queryParams.search, 'i') },
          { email: new RegExp(queryParams.search, 'i') },
          { phone: new RegExp(queryParams.search, 'i') }
        ]
      }).select('_id')
      baseQuery.userId = { $in: matchUsers.map(u => u._id) }
    }

    if (queryParams.kycStatus) {
      const kycUsers = await User.find({ kycStatus: queryParams.kycStatus }).select('_id')
      baseQuery.userId = { $in: kycUsers.map(u => u._id) }
    }

    const { filter, skip, limit, sort } = applyPaginationAndFilter(baseQuery, queryParams)
    const [students, total] = await Promise.all([
      Student.find(filter)
        .populate('userId', 'name email phone avatar isVerified kycStatus isActive lastLogin')
        .sort(sort).skip(skip).limit(limit),
      Student.countDocuments(filter)
    ])

    const studentIds = students.map(s => s._id)
    const appCounts = await Application.aggregate([
      { $match: { studentId: { $in: studentIds }, isDeleted: { $ne: true } } },
      { $group: {
        _id: '$studentId',
        count: { $sum: 1 },
        approved: { $sum: { $cond: [{ $in: ['$status',['approved','admitted','enrolled']] }, 1, 0] } }
      }}
    ])
    const appCountMap = {}
    appCounts.forEach(a => { appCountMap[a._id.toString()] = a })
    const enriched = students.map(s => {
      const obj = s.toObject()
      const counts = appCountMap[s._id.toString()] || { count: 0, approved: 0 }
      return { ...obj, applicationCount: counts.count, approvedCount: counts.approved }
    })

    let summary = null
    if (!queryParams.page || parseInt(queryParams.page) === 1) {
      const [totalStudents, verifiedStudents, kycApproved] = await Promise.all([
        Student.countDocuments({ assignedCounselorId: counselorId, isDeleted: { $ne: true } }),
        Student.countDocuments({
          assignedCounselorId: counselorId, isDeleted: { $ne: true },
          userId: { $in: (await User.find({ isVerified: true }).select('_id')).map(u => u._id) }
        }),
        Student.countDocuments({
          assignedCounselorId: counselorId, isDeleted: { $ne: true },
          userId: { $in: (await User.find({ kycStatus: 'approved' }).select('_id')).map(u => u._id) }
        }),
      ])
      summary = { totalStudents, verifiedStudents, kycApproved }
    }

    const result = paginatedResponse(enriched, total, queryParams.page, queryParams.limit)
    if (summary) result.summary = summary
    return result
  }

  async getStudentDetail(counselorId, studentId) {
    if (!isValidObjectId(studentId))
      throw { message: 'Invalid student ID.', statusCode: 400 }

    const student = await Student.findOne({
      _id: studentId,
      assignedCounselorId: counselorId,
      isDeleted: { $ne: true }
    }).populate('userId', 'name email phone avatar isVerified kycStatus createdAt lastLogin')
      .populate('referredBy', 'name email role')

    if (!student) throw {
      message: 'Student not found or not assigned to you.', statusCode: 404
    }

    const applications = await Application.find({ studentId: student._id, isDeleted: { $ne: true } })
      .populate('collegeId', 'name logo location ranking')
      .sort({ createdAt: -1 })

    const tickets = await Ticket.find({
      createdBy: student.userId?._id,
      isDeleted: { $ne: true }
    }).sort({ createdAt: -1 }).limit(10)

    return {
      student,
      applications,
      tickets,
      applicationSummary: {
        total: applications.length,
        pending: applications.filter(a => a.status === 'pending').length,
        approved: applications.filter(a => ['approved','admitted','enrolled'].includes(a.status)).length,
        rejected: applications.filter(a => a.status === 'rejected').length,
      }
    }
  }

  async addStudentNote(counselorId, studentId, noteText) {
    if (!isValidObjectId(studentId))
      throw { message: 'Invalid student ID.', statusCode: 400 }

    if (!noteText || !noteText.trim())
      throw { message: 'Note text is required.', statusCode: 400 }

    const student = await Student.findOne({
      _id: studentId,
      assignedCounselorId: counselorId,
      isDeleted: { $ne: true }
    })

    if (!student) throw {
      message: 'Student not found or not assigned to you.', statusCode: 404
    }

    const note = await Ticket.create({
      subject: 'Counselor Note',
      description: noteText.trim(),
      category: 'counseling',
      priority: 'low',
      status: 'resolved',
      createdBy: student.userId,
      assignedTo: counselorId,
      replies: [{
        message: noteText.trim(),
        repliedBy: counselorId,
        repliedAt: new Date()
      }]
    })

    return {
      message: 'Note added successfully.',
      note: {
        _id: note._id,
        text: noteText.trim(),
        addedBy: counselorId,
        addedAt: note.createdAt
      }
    }
  }

  async getStudentNotes(counselorId, studentId) {
    if (!isValidObjectId(studentId))
      throw { message: 'Invalid student ID.', statusCode: 400 }

    const student = await Student.findOne({
      _id: studentId,
      assignedCounselorId: counselorId,
      isDeleted: { $ne: true }
    })

    if (!student)
      throw { message: 'Student not found or not assigned to you.', statusCode: 404 }

    const notes = await Ticket.find({
      createdBy: student.userId,
      assignedTo: counselorId,
      subject: 'Counselor Note',
      category: 'counseling'
    }).sort({ createdAt: -1 })

    return notes.map(n => ({
      _id: n._id,
      text: n.description,
      addedAt: n.createdAt
    }))
  }

  // ■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■
  // SECTION 3: LEAD MANAGEMENT
  // ■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■
  async getMyLeads(counselorId, queryParams = {}) {
    const baseQuery = {
      assignedTo: counselorId,
      isDeleted: { $ne: true }
    }
    if (queryParams.status) baseQuery.status = queryParams.status
    if (queryParams.source) baseQuery.source = queryParams.source
    if (queryParams.search) {
      baseQuery.$or = [
        { name: new RegExp(queryParams.search, 'i') },
        { email: new RegExp(queryParams.search, 'i') },
        { phone: new RegExp(queryParams.search, 'i') }
      ]
    }
    if (queryParams.startDate || queryParams.endDate) {
      baseQuery.createdAt = {}
      if (queryParams.startDate) baseQuery.createdAt.$gte = new Date(queryParams.startDate)
      if (queryParams.endDate) baseQuery.createdAt.$lte = new Date(queryParams.endDate)
    }
    const { filter, skip, limit, sort } = applyPaginationAndFilter(baseQuery, queryParams)
    const [leads, total] = await Promise.all([
      Lead.find(filter)
        .populate('campaignId', 'name type')
        .populate('collegeInterest', 'name location')
        .sort(sort).skip(skip).limit(limit),
      Lead.countDocuments(filter)
    ])
    let summary = null
    if (!queryParams.page || parseInt(queryParams.page) === 1) {
      const [totalLeads, newLeads, contactedLeads, qualifiedLeads,
        convertedLeads, lostLeads] = await Promise.all([
        Lead.countDocuments({ assignedTo: counselorId, isDeleted: { $ne: true } }),
        Lead.countDocuments({ assignedTo: counselorId, status: 'new', isDeleted: { $ne: true } }),
        Lead.countDocuments({ assignedTo: counselorId, status: 'contacted', isDeleted: { $ne: true } }),
        Lead.countDocuments({ assignedTo: counselorId, status: 'qualified', isDeleted: { $ne: true } }),
        Lead.countDocuments({ assignedTo: counselorId, status: 'converted', isDeleted: { $ne: true } }),
        Lead.countDocuments({ assignedTo: counselorId, status: 'lost', isDeleted: { $ne: true } }),
      ])
      summary = {
        total: totalLeads, new: newLeads, contacted: contactedLeads,
        qualified: qualifiedLeads, converted: convertedLeads, lost: lostLeads,
        conversionRate: totalLeads > 0
          ? Math.round((convertedLeads / totalLeads) * 100 * 100) / 100
          : 0
      }
    }
    const result = paginatedResponse(leads, total, queryParams.page, queryParams.limit)
    if (summary) result.summary = summary
    return result
  }

  async getLeadById(counselorId, leadId) {
    if (!isValidObjectId(leadId))
      throw { message: 'Invalid lead ID.', statusCode: 400 }
    const lead = await Lead.findOne({
      _id: leadId,
      assignedTo: counselorId,
      isDeleted: { $ne: true }
    })
      .populate('campaignId', 'name type status')
      .populate('collegeInterest', 'name logo location ranking')
      .populate('assignedTo', 'name email')
    if (!lead) throw {
      message: 'Lead not found or not assigned to you.', statusCode: 404
    }
    return lead
  }

  async updateLeadStatus(counselorId, leadId, status, note) {
    if (!isValidObjectId(leadId))
      throw { message: 'Invalid lead ID.', statusCode: 400 }
    const validStatuses = ['new', 'contacted', 'qualified', 'converted', 'lost']
    if (!validStatuses.includes(status)) {
      throw {
        message: `Invalid status. Valid: ${validStatuses.join(', ')}`,
        statusCode: 400
      }
    }
    const lead = await Lead.findOne({
      _id: leadId, assignedTo: counselorId, isDeleted: { $ne: true }
    })
    if (!lead) throw {
      message: 'Lead not found or not assigned to you.', statusCode: 404
    }
    lead.status = status
    lead.lastContactedAt = new Date()
    if (status === 'converted') {
      lead.convertedAt = new Date()
    }
    if (note && note.trim()) {
      lead.notes.push({
        note: note.trim(),
        addedBy: counselorId,
        addedAt: new Date()
      })
    }
    await lead.save()
    return lead
  }

  async addLeadNote(counselorId, leadId, noteText) {
    if (!isValidObjectId(leadId))
      throw { message: 'Invalid lead ID.', statusCode: 400 }
    if (!noteText || !noteText.trim())
      throw { message: 'Note text is required.', statusCode: 400 }
    const lead = await Lead.findOne({
      _id: leadId, assignedTo: counselorId, isDeleted: { $ne: true }
    })
    if (!lead) throw {
      message: 'Lead not found or not assigned to you.', statusCode: 404
    }
    lead.notes.push({
      note: noteText.trim(),
      addedBy: counselorId,
      addedAt: new Date()
    })
    lead.lastContactedAt = new Date()
    await lead.save()
    return {
      message: 'Note added to lead.',
      note: lead.notes[lead.notes.length - 1]
    }
  }

  async convertLeadToStudent(counselorId, leadId, studentData) {
    if (!isValidObjectId(leadId))
      throw { message: 'Invalid lead ID.', statusCode: 400 }
    const lead = await Lead.findOne({
      _id: leadId, assignedTo: counselorId, isDeleted: { $ne: true }
    })
    if (!lead) throw {
      message: 'Lead not found or not assigned to you.', statusCode: 404
    }
    if (lead.status === 'converted')
      throw { message: 'This lead is already converted.', statusCode: 422 }

    const existingUser = await User.findOne({ email: lead.email, isDeleted: { $ne: true } })
    if (existingUser) {
      const existingStudent = await Student.findOne({ userId: existingUser._id })
      if (existingStudent) {
        existingStudent.assignedCounselorId = counselorId
        existingStudent.referredBy = counselorId
        await existingStudent.save()
      }
      lead.status = 'converted'
      lead.convertedAt = new Date()
      lead.notes.push({
        note: 'Converted — existing account linked.',
        addedBy: counselorId,
        addedAt: new Date()
      })
      await lead.save()
      return { message: 'Existing student linked to lead.', userId: existingUser._id, isNew: false }
    }

    const { name, email, phone } = lead
    const newUser = await User.create({
      name: name || studentData.name,
      email: email || studentData.email,
      phone: phone || studentData.phone,
      password: 'Welcome@123',
      role: ROLES.STUDENT,
      isActive: true,
      isVerified: false
    })

    const newStudent = await Student.create({
      userId: newUser._id,
      assignedCounselorId: counselorId,
      referredBy: counselorId
    })

    lead.status = 'converted'
    lead.convertedAt = new Date()
    lead.notes.push({
      note: `Converted to student. User ID: ${newUser._id}`,
      addedBy: counselorId,
      addedAt: new Date()
    })
    await lead.save()

    try {
      const emailService = require('../../shared-services/email.service')
      await emailService.sendWelcomeEmail(newUser.email, newUser.name, 'student')
    } catch(e) { /* non-blocking */ }

    await Notification.create({
      userId: counselorId,
      title: 'Lead Converted to Student',
      message: `Lead "${lead.name}" has been successfully converted to student "${newUser.name}".`,
      type: 'lead',
      isRead: false,
      metadata: { leadId: lead._id, studentId: newStudent._id, userId: newUser._id }
    })

    return {
      message: 'Lead converted to student successfully.',
      userId: newUser._id,
      studentId: newStudent._id,
      isNew: true,
      note: 'Student will receive login credentials via email.'
    }
  }

  // ■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■
  // SECTION 5: COLLEGE RECOMMENDATIONS
  // ■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■
  async recommendCollegesToStudent(counselorId, studentId, collegeIds, message) {
    if (!isValidObjectId(studentId))
      throw { message: 'Invalid student ID.', statusCode: 400 }
    if (!collegeIds || !Array.isArray(collegeIds) || collegeIds.length === 0)
      throw { message: 'At least one college ID is required.', statusCode: 400 }
    if (collegeIds.length > 10)
      throw { message: 'Maximum 10 colleges can be recommended at once.', statusCode: 400 }
    for (const id of collegeIds) {
      if (!isValidObjectId(id))
        throw { message: `Invalid college ID: ${id}`, statusCode: 400 }
    }
    const student = await Student.findOne({
      _id: studentId,
      assignedCounselorId: counselorId,
      isDeleted: { $ne: true }
    })
    if (!student) throw {
      message: 'Student not found or not assigned to you.', statusCode: 404
    }
    const colleges = await College.find({
      _id: { $in: collegeIds },
      status: 'approved',
      isDeleted: { $ne: true }
    }).select('name logo location ranking courses placementPercentage')
    if (colleges.length === 0)
      throw { message: 'No approved colleges found from the provided IDs.', statusCode: 404 }
    const collegeNames = colleges.map(c => c.name).join(', ')
    await Notification.create({
      userId: student.userId,
      title: 'College Recommendations from Your Counselor',
      message: message
        ? message
        : `Your counselor has recommended these colleges for you: ${collegeNames}. Login to view details.`,
      type: 'system',
      metadata: {
        recommendedColleges: colleges.map(c => ({
          _id: c._id, name: c.name, logo: c.logo,
          location: c.location, ranking: c.ranking
        })),
        recommendedBy: counselorId,
        customMessage: message || null
      }
    })
    if (global.io) {
      global.io.to('user:' + student.userId.toString()).emit('new_notification', {
        title: 'College Recommendations',
        message: `${colleges.length} colleges recommended by your counselor`,
        type: 'system'
      })
    }

    await Notification.create({
      userId: counselorId,
      title: 'Colleges Recommended',
      message: `You recommended ${colleges.length} college(s) to student.`,
      type: 'system',
      isRead: false,
      metadata: { studentId, recommendedColleges: colleges.map(c => c._id) }
    })

    return {
      message: `${colleges.length} college(s) recommended to student successfully.`,
      recommendedColleges: colleges,
      studentId,
      notificationSent: true
    }
  }

  async getCollegesForRecommendation(counselorId, queryParams) {
    const baseQuery = { status: 'approved', isDeleted: { $ne: true } }
    if (queryParams.search) {
      baseQuery.$or = [
        { name: new RegExp(queryParams.search, 'i') },
        { 'location.city': new RegExp(queryParams.search, 'i') },
        { 'location.state': new RegExp(queryParams.search, 'i') }
      ]
    }
    if (queryParams.city)
      baseQuery['location.city'] = new RegExp(queryParams.city, 'i')
    if (queryParams.state)
      baseQuery['location.state'] = new RegExp(queryParams.state, 'i')
    if (queryParams.course)
      baseQuery['courses.name'] = new RegExp(queryParams.course, 'i')
    if (queryParams.type)
      baseQuery.type = queryParams.type
    const { filter, skip, limit, sort } = applyPaginationAndFilter(baseQuery, queryParams)
    const finalSort = queryParams.sortBy ? sort : { ranking: 1 }
    const [colleges, total] = await Promise.all([
      College.find(filter)
        .select('name logo description type location courses ranking placementPercentage averagePackage')
        .sort(finalSort).skip(skip).limit(limit),
      College.countDocuments(filter)
    ])
    return paginatedResponse(colleges, total, queryParams.page, queryParams.limit)
  }

  // ■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■
  // SECTION 6: PERFORMANCE DASHBOARD
  // ■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■
  async getMyPerformance(counselorId, queryParams) {
    const now = new Date()
    const startDate = queryParams.startDate
      ? new Date(queryParams.startDate)
      : new Date(now.getFullYear(), now.getMonth() - 5, 1)
    const endDate = queryParams.endDate ? new Date(queryParams.endDate) : now
    const assignedStudents = await Student.find({
      assignedCounselorId: counselorId, isDeleted: { $ne: true }
    }).select('_id userId')
    const studentIds = assignedStudents.map(s => s._id)
    const applications = await Application.find({
      studentId: { $in: studentIds },
      isDeleted: { $ne: true }
    }).select('status createdAt studentId collegeId course')
    const appStats = {
      total: applications.length,
      pending: applications.filter(a => a.status === 'pending').length,
      reviewed: applications.filter(a => a.status === 'reviewed').length,
      approved: applications.filter(a =>
        ['approved', 'admitted', 'enrolled'].includes(a.status)).length,
      rejected: applications.filter(a => a.status === 'rejected').length,
      conversionRate: applications.length > 0
        ? Math.round((
          applications.filter(a => ['approved', 'admitted', 'enrolled'].includes(a.status)).length
          / applications.length
        ) * 100 * 100) / 100
        : 0
    }
    const leadStats = await Lead.aggregate([
      { $match: { assignedTo: new mongoose.Types.ObjectId(counselorId), isDeleted: { $ne: true } } },
      { $group: {
        _id: '$status',
        count: { $sum: 1 }
      }}
    ])
    const leadMap = {}
    leadStats.forEach(l => { leadMap[l._id] = l.count })
    const totalLeads = Object.values(leadMap).reduce((a, b) => a + b, 0)
    const convertedLeads = leadMap['converted'] || 0
    const monthlyApplications = await Application.aggregate([
      { $match: {
        studentId: { $in: studentIds },
        isDeleted: { $ne: true },
        createdAt: { $gte: startDate, $lte: endDate }
      }},
      { $group: {
        _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
        total: { $sum: 1 },
        approved: { $sum: {
          $cond: [{ $in: ['$status', ['approved', 'admitted', 'enrolled']] }, 1, 0]
        }}
      }},
      { $sort: { _id: 1 } }
    ])
    const [totalCalls, completedCalls] = await Promise.all([
      Ticket.countDocuments({
        assignedTo: counselorId, category: 'counseling',
        subject: { $ne: 'Counselor Note' }
      }),
      Ticket.countDocuments({
        assignedTo: counselorId, category: 'counseling',
        status: 'resolved', subject: { $ne: 'Counselor Note' }
      }),
    ])
    return {
      period: { startDate, endDate },
      students: { total: assignedStudents.length },
      applications: appStats,
      leads: {
        total: totalLeads,
        converted: convertedLeads,
        new: leadMap['new'] || 0,
        contacted: leadMap['contacted'] || 0,
        qualified: leadMap['qualified'] || 0,
        lost: leadMap['lost'] || 0,
        conversionRate: totalLeads > 0
          ? Math.round((convertedLeads / totalLeads) * 100 * 100) / 100
          : 0
      },
      calls: {
        total: totalCalls,
        completed: completedCalls,
        completionRate: totalCalls > 0
          ? Math.round((completedCalls / totalCalls) * 100 * 100) / 100
          : 0
      },
      monthlyTrend: monthlyApplications
    }
  }

  async getMyDashboard(counselorId) {
    const now = new Date()
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
    const assignedStudents = await Student.find({
      assignedCounselorId: counselorId, isDeleted: { $ne: true }
    }).select('_id')
    const studentIds = assignedStudents.map(s => s._id)
    const [
      totalStudents, totalLeads, convertedLeads,
      totalApplications, pendingApplications, approvedApplications,
      scheduledCalls, unreadNotifications,
      newStudentsThisMonth, newLeadsThisMonth
    ] = await Promise.all([
      Student.countDocuments({ assignedCounselorId: counselorId, isDeleted: { $ne: true } }),
      Lead.countDocuments({ assignedTo: counselorId, isDeleted: { $ne: true } }),
      Lead.countDocuments({ assignedTo: counselorId, status: 'converted', isDeleted: { $ne: true } }),
      Application.countDocuments({ studentId: { $in: studentIds }, isDeleted: { $ne: true } }),
      Application.countDocuments({ studentId: { $in: studentIds }, status: 'pending', isDeleted: { $ne: true } }),
      Application.countDocuments({ studentId: { $in: studentIds },
        status: { $in: ['approved', 'admitted', 'enrolled'] }, isDeleted: { $ne: true } }),
      Ticket.countDocuments({ assignedTo: counselorId, category: 'counseling',
        status: 'open', subject: { $ne: 'Counselor Note' } }),
      Notification.countDocuments({ userId: counselorId, isRead: false, isDeleted: { $ne: true } }),
      Student.countDocuments({ assignedCounselorId: counselorId, isDeleted: { $ne: true },
        createdAt: { $gte: startOfMonth } }),
      Lead.countDocuments({ assignedTo: counselorId, isDeleted: { $ne: true },
        createdAt: { $gte: startOfMonth } }),
    ])
    const recentStudents = await Student.find({
      assignedCounselorId: counselorId, isDeleted: { $ne: true }
    }).populate('userId', 'name email avatar kycStatus')
      .sort({ createdAt: -1 }).limit(5)
    const today = new Date()
    const todayStart = new Date(today.setHours(0, 0, 0, 0))
    const todayEnd = new Date(today.setHours(23, 59, 59, 999))
    const todayCalls = await Ticket.find({
      assignedTo: counselorId, category: 'counseling',
      status: 'open', subject: { $ne: 'Counselor Note' },
      createdAt: { $gte: todayStart, $lte: todayEnd }
    }).populate('createdBy', 'name avatar').limit(5)
    return {
      stats: {
        students: { total: totalStudents, newThisMonth: newStudentsThisMonth },
        leads: { total: totalLeads, converted: convertedLeads,
          newThisMonth: newLeadsThisMonth,
          conversionRate: totalLeads > 0
            ? Math.round((convertedLeads / totalLeads) * 100 * 100) / 100 : 0 },
        applications: { total: totalApplications, pending: pendingApplications,
          approved: approvedApplications },
        calls: { scheduled: scheduledCalls },
        notifications: { unread: unreadNotifications }
      },
      recentStudents: recentStudents.map(s => ({
        _id: s._id,
        name: s.userId?.name,
        email: s.userId?.email,
        avatar: s.userId?.avatar,
        kycStatus: s.userId?.kycStatus,
        createdAt: s.createdAt
      })),
      todayCalls: todayCalls.map(c => ({
        _id: c._id,
        subject: c.subject,
        student: c.createdBy
      }))
    }
  }

  // ── PRIVATE HELPER ─────────────────────────────────────────────────────────────
  async getCounselorByUser(userId) {
    const counselor = await User.findOne({
      _id: userId,
      role: ROLES.COUNSELOR,
      isDeleted: { $ne: true }
    })
    if (!counselor) {
      throw { message: 'Counselor profile not found.', statusCode: 404 }
    }
    return counselor
  }

  // ■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■
  // SECTION 7: APPLICATIONS (via assigned counselor on Application)
  // ■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■
  async getMyApplications(userId, queryParams = {}) {
    const counselor = await this.getCounselorByUser(userId)
    const baseQuery = { assignedCounselor: counselor._id, isDeleted: { $ne: true } }

    if (queryParams.status) baseQuery.status = queryParams.status
    if (queryParams.course) baseQuery.course = { $regex: queryParams.course, $options: 'i' }

    const { filter, skip, limit, sort } = applyPaginationAndFilter(baseQuery, queryParams)

    const [applications, total] = await Promise.all([
      Application.find(filter)
        .populate({ path: 'studentId', populate: { path: 'userId', select: 'name email phone avatar' } })
        .populate('collegeId', 'name logo')
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .lean(),
      Application.countDocuments(filter)
    ])

    return paginatedResponse(applications, total, queryParams.page, queryParams.limit)
  }

  async getMyApplicationById(userId, applicationId) {
    if (!isValidObjectId(applicationId)) {
      throw { message: 'Invalid application ID.', statusCode: 400 }
    }

    const counselor = await this.getCounselorByUser(userId)
    const application = await Application.findOne({
      _id: applicationId,
      assignedCounselor: counselor._id,
      isDeleted: { $ne: true }
    })
      .populate({ path: 'studentId', populate: { path: 'userId', select: 'name email phone avatar kycStatus isVerified' } })
      .populate('collegeId', 'name logo')
      .lean()

    if (!application) {
      throw { message: 'Application not found or not assigned to you.', statusCode: 404 }
    }

    return application
  }

  async getMyApplicationStats(userId) {
    const counselor = await this.getCounselorByUser(userId)
    const now = new Date()
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)

    const [
      total,
      pending,
      reviewed,
      approved,
      rejected,
      admitted,
      thisMonth
    ] = await Promise.all([
      Application.countDocuments({ assignedCounselor: counselor._id, isDeleted: { $ne: true } }),
      Application.countDocuments({ assignedCounselor: counselor._id, status: 'pending', isDeleted: { $ne: true } }),
      Application.countDocuments({ assignedCounselor: counselor._id, status: 'reviewed', isDeleted: { $ne: true } }),
      Application.countDocuments({ assignedCounselor: counselor._id, status: 'approved', isDeleted: { $ne: true } }),
      Application.countDocuments({ assignedCounselor: counselor._id, status: 'rejected', isDeleted: { $ne: true } }),
      Application.countDocuments({ assignedCounselor: counselor._id, status: 'admitted', isDeleted: { $ne: true } }),
      Application.countDocuments({ assignedCounselor: counselor._id, createdAt: { $gte: startOfMonth }, isDeleted: { $ne: true } })
    ])

    return {
      total,
      pending,
      reviewed,
      approved,
      rejected,
      admitted,
      thisMonth,
      conversionRate: total > 0 ? Math.round((approved / total) * 100 * 100) / 100 : 0
    }
  }

  // ■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■
  // SECTION 7: CALLS (via Ticket)
  // ■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■
  async scheduleCall(counselorId, callData) {
    const { studentId, scheduledAt, type = 'call', notes, subject } = callData

    if (!isValidObjectId(studentId)) {
      throw { message: 'Invalid student ID.', statusCode: 400 }
    }
    if (!scheduledAt) {
      throw { message: 'Scheduled date/time is required.', statusCode: 400 }
    }

    const student = await Student.findOne({
      _id: studentId,
      assignedCounselorId: counselorId,
      isDeleted: { $ne: true }
    })

    if (!student) {
      throw { message: 'Student not found or not assigned to you.', statusCode: 404 }
    }

    const call = await Ticket.create({
      subject: subject || `Counseling Call — ${type}`,
      description: notes || '',
      category: 'counseling',
      priority: 'medium',
      status: 'open',
      scheduledAt: new Date(scheduledAt),
      createdBy: student.userId,
      assignedTo: counselorId
    })

    const studentName = await User.findById(student.userId).select('name').then(u => u?.name || 'Student')

    await Notification.create({
      userId: counselorId,
      title: 'Call Scheduled',
      message: `A ${type} call has been scheduled with "${studentName}" regarding "${call.subject}".`,
      type: 'scheduled',
      isRead: false,
      scheduledAt: new Date(scheduledAt),
      metadata: { studentId: student._id, callId: call._id, type }
    })

    return { message: 'Call scheduled successfully.', call }
  }

  async getMyCalls(counselorId, queryParams = {}) {
    const baseQuery = {
      assignedTo: counselorId,
      category: 'counseling',
      subject: { $ne: 'Counselor Note' },
      isDeleted: { $ne: true }
    }

    if (queryParams.status) baseQuery.status = queryParams.status

    const { filter, skip, limit, sort } = applyPaginationAndFilter(baseQuery, queryParams)

    const [calls, total] = await Promise.all([
      Ticket.find(filter)
        .populate('createdBy', 'name email phone')
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .lean(),
      Ticket.countDocuments(filter)
    ])

    return paginatedResponse(calls, total, queryParams.page, queryParams.limit)
  }

  async updateCallOutcome(counselorId, callId, updateData) {
    const { outcome, notes, status } = updateData

    const call = await Ticket.findOne({
      _id: callId,
      assignedTo: counselorId,
      category: 'counseling',
      subject: { $ne: 'Counselor Note' },
      isDeleted: { $ne: true }
    })

    if (!call) {
      throw { message: 'Call not found or not assigned to you.', statusCode: 404 }
    }

    if (outcome) call.outcome = outcome
    if (notes) call.notes = notes
    if (status) call.status = status

    await call.save()

    await Notification.create({
      userId: counselorId,
      title: 'Call Outcome Updated',
      message: `Call "${call.subject}" status has been changed to "${status}".`,
      type: 'scheduled',
      isRead: false,
      metadata: { callId: call._id, status, outcome, notes }
    })

    return { message: 'Call outcome updated.', call }
  }

  async cancelCall(counselorId, callId, reason) {
    const call = await Ticket.findOne({
      _id: callId,
      assignedTo: counselorId,
      category: 'counseling',
      subject: { $ne: 'Counselor Note' },
      isDeleted: { $ne: true }
    })

    if (!call) {
      throw { message: 'Call not found or not assigned to you.', statusCode: 404 }
    }

    call.status = 'closed'
    call.remarks = reason || 'Cancelled by counselor'
    await call.save()

    await Notification.create({
      userId: counselorId,
      title: 'Call Cancelled',
      message: `Call "${call.subject}" has been cancelled.`,
      type: 'scheduled',
      isRead: false,
      metadata: { callId: call._id, reason: call.remarks }
    })

    return { message: 'Call cancelled.', call }
  }

  // ■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■
  // SECTION 8: SESSIONS (via Ticket)
  // ■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■
  async getMySessions(userId, queryParams = {}) {
    const counselor = await this.getCounselorByUser(userId)
    const baseQuery = {
      assignedTo: userId,
      category: 'counseling',
      isDeleted: { $ne: true }
    }

    if (queryParams.status) baseQuery.status = queryParams.status

    const { filter, skip, limit, sort } = applyPaginationAndFilter(baseQuery, queryParams)

    const [sessions, total] = await Promise.all([
      Ticket.find(filter)
        .populate('createdBy', 'name email phone')
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .lean(),
      Ticket.countDocuments(filter)
    ])

    return paginatedResponse(sessions, total, queryParams.page, queryParams.limit)
  }

  async scheduleSession(userId, sessionData) {
    const { studentId, preferredDate, preferredTime, type = 'video', notes, subject } = sessionData

    if (!isValidObjectId(studentId)) {
      throw { message: 'Invalid student ID.', statusCode: 400 }
    }
    if (!preferredDate) {
      throw { message: 'Preferred date is required.', statusCode: 400 }
    }
    if (!preferredTime) {
      throw { message: 'Preferred time is required.', statusCode: 400 }
    }

    const counselor = await this.getCounselorByUser(userId)
    const student = await Student.findOne({ _id: studentId, assignedCounselorId: userId, isDeleted: { $ne: true } })

    if (!student) {
      throw { message: 'Student not found or not assigned to you.', statusCode: 404 }
    }

    const session = await Ticket.create({
      subject: subject || `Counseling Session — ${type}`,
      description: `Date: ${preferredDate}\nTime: ${preferredTime}\nType: ${type}\nNotes: ${notes || 'None'}`,
      category: 'counseling',
      priority: 'medium',
      status: 'open',
      createdBy: student.userId,
      assignedTo: userId
    })

    await Notification.create({
      userId: student.userId,
      title: 'Counseling Session Scheduled',
      message: `Your ${type} session is scheduled on ${preferredDate} at ${preferredTime}`,
      type: 'system',
      metadata: { sessionId: session._id }
    })

    await Notification.create({
      userId: userId,
      title: 'Session Scheduled',
      message: `A ${type} session has been scheduled with student regarding "${session.subject}".`,
      type: 'scheduled',
      isRead: false,
      metadata: { sessionId: session._id, studentId: student._id, type, date: preferredDate, time: preferredTime }
    })

    return { message: 'Session scheduled successfully.', session }
  }

  async getMySessionById(userId, sessionId) {
    if (!isValidObjectId(sessionId)) {
      throw { message: 'Invalid session ID.', statusCode: 400 }
    }

    const counselor = await this.getCounselorByUser(userId)
    const session = await Ticket.findOne({
      _id: sessionId,
      assignedTo: userId,
      category: 'counseling',
      isDeleted: { $ne: true }
    })
      .populate('createdBy', 'name email phone')
      .lean()

    if (!session) {
      throw { message: 'Session not found or not assigned to you.', statusCode: 404 }
    }

    return session
  }

  async updateMySessionStatus(userId, sessionId, status) {
    const counselor = await this.getCounselorByUser(userId)
    const session = await Ticket.findOne({
      _id: sessionId,
      assignedTo: userId,
      category: 'counseling',
      isDeleted: { $ne: true }
    })

    if (!session) {
      throw { message: 'Session not found or not assigned to you.', statusCode: 404 }
    }

    const allowedStatuses = ['open', 'in_progress', 'resolved', 'closed']
    if (!allowedStatuses.includes(status)) {
      throw { message: `Invalid status. Allowed: ${allowedStatuses.join(', ')}`, statusCode: 400 }
    }

    session.status = status
    await session.save()

    await Notification.create({
      userId: userId,
      title: 'Session Status Updated',
      message: `Session "${session.subject}" status has been changed to "${status}".`,
      type: 'scheduled',
      isRead: false,
      metadata: { sessionId: session._id, status }
    })

    return session
  }

  async cancelMySession(userId, sessionId) {
    const counselor = await this.getCounselorByUser(userId)
    const session = await Ticket.findOne({
      _id: sessionId,
      assignedTo: userId,
      category: 'counseling',
      isDeleted: { $ne: true }
    })

    if (!session) {
      throw { message: 'Session not found or not assigned to you.', statusCode: 404 }
    }

    session.status = 'closed'
    session.remarks = (session.remarks || '') + ' (Session cancelled)'
    await session.save()

    await Notification.create({
      userId: userId,
      title: 'Session Cancelled',
      message: `Session "${session.subject}" has been cancelled.`,
      type: 'scheduled',
      isRead: false,
      metadata: { sessionId: session._id }
    })

    return { message: 'Session cancelled.', session }
  }

  // ■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■
  // SECTION 9: TICKETS
  // ■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■
  async getMyTickets(userId, queryParams = {}) {
    const counselor = await this.getCounselorByUser(userId)
    const baseQuery = { assignedTo: userId, isDeleted: { $ne: true } }

    if (queryParams.status) baseQuery.status = queryParams.status

    const { filter, skip, limit, sort } = applyPaginationAndFilter(baseQuery, queryParams)

    const [tickets, total] = await Promise.all([
      Ticket.find(filter)
        .populate('createdBy', 'name email')
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .lean(),
      Ticket.countDocuments(filter)
    ])

    return paginatedResponse(tickets, total, queryParams.page, queryParams.limit)
  }

  async getMyTicketById(userId, ticketId) {
    if (!isValidObjectId(ticketId)) {
      throw { message: 'Invalid ticket ID.', statusCode: 400 }
    }

    const counselor = await this.getCounselorByUser(userId)
    const ticket = await Ticket.findOne({
      _id: ticketId,
      assignedTo: userId,
      isDeleted: { $ne: true }
    })
      .populate('createdBy', 'name email')
      .populate('replies.repliedBy', 'name role')
      .lean()

    if (!ticket) {
      throw { message: 'Ticket not found or not assigned to you.', statusCode: 404 }
    }

    return ticket
  }

  async replyToMyTicket(userId, ticketId, message) {
    const counselor = await this.getCounselorByUser(userId)
    const ticket = await Ticket.findOne({
      _id: ticketId,
      assignedTo: userId,
      isDeleted: { $ne: true }
    })

    if (!ticket) {
      throw { message: 'Ticket not found or not assigned to you.', statusCode: 404 }
    }

    ticket.replies.push({
      message,
      repliedBy: userId,
      repliedAt: new Date()
    })
    ticket.status = 'in_progress'
    await ticket.save()

    try {
      await Notification.create({
        userId: ticket.createdBy,
        title: 'Ticket Reply',
        message: `${counselor.name} replied to your ticket: ${ticket.subject}`,
        type: 'system',
        metadata: { ticketId: ticket._id }
      })
    } catch (e) { /* non-blocking */ }

    return ticket
  }

  // ■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■
  // SECTION 10: NOTIFICATIONS
  // ■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■
  async getMyNotifications(userId, queryParams = {}) {
    const baseQuery = { userId, isDeleted: { $ne: true } }

    if (queryParams.status === 'unread') baseQuery.isRead = false
    if (queryParams.status === 'read') baseQuery.isRead = true
    if (queryParams.type) baseQuery.type = queryParams.type

    const { filter, skip, limit, sort } = applyPaginationAndFilter(baseQuery, queryParams)

    const [notifications, total] = await Promise.all([
      Notification.find(filter).sort(sort).skip(skip).limit(limit),
      Notification.countDocuments(filter)
    ])

    const unreadCount = await Notification.countDocuments({
      userId,
      isRead: false,
      isDeleted: { $ne: true }
    })

    const result = paginatedResponse(notifications, total, queryParams.page, queryParams.limit)
    result.unreadCount = unreadCount
    return result
  }

  async markMyNotificationRead(userId, notificationId) {
    const notification = await Notification.findOneAndUpdate(
      { _id: notificationId, userId, isDeleted: { $ne: true } },
      { isRead: true, readAt: new Date() },
      { new: true }
    )

    if (!notification) {
      throw { message: 'Notification not found.', statusCode: 404 }
    }

    return notification
  }

  async markNotificationRead(counselorId, notificationId) {
    if (!isValidObjectId(notificationId)) {
      throw { message: 'Invalid notification ID.', statusCode: 400 }
    }
    const notification = await Notification.findOneAndUpdate(
      { _id: notificationId, userId: counselorId, isDeleted: { $ne: true } },
      { isRead: true, readAt: new Date() },
      { new: true }
    )

    if (!notification) {
      throw { message: 'Notification not found.', statusCode: 404 }
    }

    return notification
  }

  async markAllMyNotificationsRead(userId) {
    await Notification.updateMany(
      { userId, isRead: false, isDeleted: { $ne: true } },
      { isRead: true, readAt: new Date() }
    )

    return { message: 'All notifications marked as read.' }
  }

  async markAllNotificationsRead(counselorId) {
    await Notification.updateMany(
      { userId: counselorId, isRead: false, isDeleted: { $ne: true } },
      { isRead: true, readAt: new Date() }
    )

    return { message: 'All notifications marked as read.' }
  }
}

module.exports = new CounselorService()