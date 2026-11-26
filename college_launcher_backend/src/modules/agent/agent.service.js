const mongoose = require('mongoose')
const User = require('../../database/models/User')
const Student = require('../../database/models/Student')
const Application = require('../../database/models/Application')
const Commission = require('../../database/models/Commission')
const CommissionRule = require('../../database/models/CommissionRule')
const Wallet = require('../../database/models/Wallet')
const Withdrawal = require('../../database/models/Withdrawal')
const Transaction = require('../../database/models/Transaction')
const KYC = require('../../database/models/KYC')
const Notification = require('../../database/models/Notification')
const CommissionSettings = require('../../database/models/CommissionSettings')
const Lead = require('../../database/models/Lead')
const { AuditLog, AUDIT_ACTIONS, AUDIT_TYPES } = require('../../database/models/AuditLog')
const { applyPaginationAndFilter, paginatedResponse } = require('../../common/utils/pagination')
const { isValidObjectId, generateReferralCode } = require('../../common/utils/helpers')
const { ROLES } = require('../../config/constants')

class AgentService {

  // ─────────────────────────────────────────────────────────────
  // SECTION 1: PROFILE
  // ─────────────────────────────────────────────────────────────

  async getMyProfile(agentId) {
    const agent = await User.findById(agentId)
      .select('-password -refreshToken -refreshTokenExpires')
    if (!agent) throw { message: 'Agent profile not found.', statusCode: 404 }
    if (agent.role !== ROLES.AGENT)
      throw { message: 'Unauthorized.', statusCode: 403 }

    let wallet = await Wallet.findOne({ userId: agentId })
    if (!wallet) {
      wallet = await Wallet.create({ userId: agentId, balance: 0, totalEarned: 0, totalWithdrawn: 0, currency: 'INR' })
    }

    const [totalReferred, totalCommissions, pendingCommissions, kycRecord] = await Promise.all([
      Student.countDocuments({ referredBy: agentId, isDeleted: false }),
      Commission.countDocuments({ agentId, isDeleted: false }),
      Commission.countDocuments({ agentId, status: 'pending', isDeleted: false }),
      KYC.findOne({ userId: agentId }).select('status')
    ])

    return {
      profile: agent,
      wallet: {
        balance: wallet.balance,
        totalEarned: wallet.totalEarned,
        totalWithdrawn: wallet.totalWithdrawn,
        currency: wallet.currency
      },
      stats: {
        totalReferred,
        totalCommissions,
        pendingCommissions,
        kycStatus: kycRecord?.status || 'not_submitted'
      }
    }
  }

  async updateMyProfile(agentId, updateData) {
    const allowed = ['bio', 'region', 'specialization', 'experience', 'phone']
    const updates = {}
    allowed.forEach(f => { if (updateData[f] !== undefined) updates[f] = updateData[f] })

    const updated = await User.findByIdAndUpdate(
      agentId,
      { $set: updates },
      { new: true, runValidators: true }
    ).select('-password -refreshToken -refreshTokenExpires')

    if (!updated) throw { message: 'Agent not found.', statusCode: 404 }
    return updated
  }

  // ─────────────────────────────────────────────────────────────
  // SECTION 2: REFERRAL LINK
  // ─────────────────────────────────────────────────────────────

  async getMyReferralLink(agentId) {
    const agent = await User.findById(agentId).select('name email referralCode')
    if (!agent) throw { message: 'Agent not found.', statusCode: 404 }

    let referralCode = agent.referralCode
    if (!referralCode) {
      referralCode = generateReferralCode(agentId)
      agent.referralCode = referralCode
      await agent.save()
    }
    const { LANDING_URL } = require('../../config/env')
    const referralLink = `${LANDING_URL}/signup?ref=${referralCode}`

    const totalRegistrations = await Student.countDocuments({ referredBy: agentId, isDeleted: false })

    const approvedApps = await Application.find({
      referredBy: agentId,
      status: { $in: ['approved', 'admitted', 'enrolled'] },
      isDeleted: false
    }).select('studentId').lean()

    const convertedStudentIds = [...new Set(approvedApps.map(a => a.studentId?.toString()).filter(Boolean))]
    const totalConversions = await Student.countDocuments({
      referredBy: agentId,
      isDeleted: false,
      _id: { $in: convertedStudentIds }
    })

    return {
      referralCode,
      referralLink,
      stats: {
        totalRegistrations,
        totalConversions,
        conversionRate: totalRegistrations > 0
          ? Math.round((totalConversions / totalRegistrations) * 100 * 100) / 100
          : 0
      }
    }
  }

  // ─────────────────────────────────────────────────────────────
  // SECTION 3: REFERRED STUDENTS
  // ─────────────────────────────────────────────────────────────

  async getMyReferredStudents(agentId, queryParams) {
    const baseQuery = { referredBy: agentId, isDeleted: false }

    if (queryParams.search) {
      const matchUsers = await User.find({
        $or: [
          { name: new RegExp(queryParams.search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i') },
          { email: new RegExp(queryParams.search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i') },
          { phone: new RegExp(queryParams.search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i') }
        ]
      }).select('_id')
      baseQuery.userId = { $in: matchUsers.map(u => u._id) }
    }

    const { filter, skip, limit, sort } = applyPaginationAndFilter(baseQuery, queryParams)

    const [students, total] = await Promise.all([
      Student.find(filter)
        .populate('userId', 'name email phone avatar isVerified kycStatus createdAt')
        .sort(sort).skip(skip).limit(limit),
      Student.countDocuments(filter)
    ])

    const studentIds = students.map(s => s._id)

    const [appCounts, commissionData] = await Promise.all([
      Application.aggregate([
        { $match: { studentId: { $in: studentIds }, isDeleted: false } },
        {
          $group: {
            _id: '$studentId',
            total: { $sum: 1 },
            approved: {
              $sum: { $cond: [{ $in: ['$status', ['approved', 'admitted', 'enrolled']] }, 1, 0] }
            }
          }
        }
      ]),
      Commission.aggregate([
        {
          $match: {
            agentId: new mongoose.Types.ObjectId(agentId),
            isDeleted: false
          }
        },
        { $group: { _id: '$agentId', totalEarned: { $sum: '$amount' } } }
      ])
    ])

    const appMap = {}
    appCounts.forEach(a => { appMap[a._id.toString()] = a })

    const enriched = students.map(s => {
      const obj = s.toObject()
      const counts = appMap[s._id.toString()] || { total: 0, approved: 0 }
      return {
        ...obj,
        applicationCount: counts.total,
        approvedCount: counts.approved,
        hasConversion: counts.approved > 0
      }
    })

    let summary = null
    if (!queryParams.page || parseInt(queryParams.page) === 1) {
      const totalStudents = await Student.countDocuments({ referredBy: agentId, isDeleted: false })
      const convertedApps = await Application.distinct('studentId', {
        referredBy: agentId,
        status: { $in: ['approved', 'admitted', 'enrolled'] },
        isDeleted: false
      })
      summary = {
        totalReferred: totalStudents,
        converted: convertedApps.length,
        conversionRate: totalStudents > 0
          ? Math.round((convertedApps.length / totalStudents) * 100 * 100) / 100
          : 0
      }
    }

    const result = paginatedResponse(enriched, total, queryParams.page, queryParams.limit)
    if (summary) result.summary = summary
    return result
  }

  async getReferredStudentDetail(agentId, studentId) {
    if (!isValidObjectId(studentId))
      throw { message: 'Invalid student ID.', statusCode: 400 }

    const student = await Student.findOne({
      _id: studentId,
      referredBy: agentId,
      isDeleted: false
    })
      .populate('userId', 'name email phone avatar isVerified kycStatus createdAt')
      .populate('assignedCounselorId', 'name email phone')

    if (!student) throw { message: 'Student not found or not referred by you.', statusCode: 404 }

    const applications = await Application.find({
      studentId: student._id, isDeleted: false
    }).populate('collegeId', 'name logo location ranking').sort({ createdAt: -1 })

    const applicationIds = applications.map(a => a._id)
    const commissions = await Commission.find({
      agentId,
      applicationId: { $in: applicationIds },
      isDeleted: false
    })

    const totalEarned = commissions.reduce((sum, c) => sum + c.amount, 0)

    return {
      student,
      applications: applications.map(app => ({
        _id: app._id,
        course: app.course,
        status: app.status,
        paymentStatus: app.paymentStatus,
        college: app.collegeId,
        createdAt: app.createdAt
      })),
      commissionEarned: totalEarned,
      commissions: commissions.map(c => ({
        _id: c._id,
        amount: c.amount,
        status: c.status,
        applicationId: c.applicationId
      }))
    }
  }

  // ─────────────────────────────────────────────────────────────
  // SECTION 4: KYC MANAGEMENT
  // ─────────────────────────────────────────────────────────────

  async getMyKYC(agentId) {
    const kyc = await KYC.findOne({ userId: agentId })
    if (!kyc) {
      return {
        status: 'not_submitted',
        documents: [],
        message: 'KYC not yet submitted. Please submit your documents.'
      }
    }
    return kyc
  }

  async submitKYC(agentId, documents) {
    if (!documents || !Array.isArray(documents) || documents.length === 0) {
      throw { message: 'At least one document is required.', statusCode: 400 }
    }

    const validDocTypes = ['aadhaar', 'pan', 'passport', 'voter_id', 'driving_license', 'bank_statement']

    for (const doc of documents) {
      if (!doc.type) throw { message: 'Document type is required for each document.', statusCode: 400 }
      if (!validDocTypes.includes(doc.type)) {
        throw { message: `Invalid doc type: ${doc.type}. Valid: ${validDocTypes.join(', ')}`, statusCode: 400 }
      }
      if (!doc.documentUrl) throw { message: 'Document URL is required.', statusCode: 400 }
    }

    const existing = await KYC.findOne({ userId: agentId })
    if (existing && existing.status === 'approved') {
      throw { message: 'KYC is already approved. Cannot re-submit.', statusCode: 422 }
    }

    const kycData = {
      userId: agentId,
      documents: documents.map(d => ({
        type: d.type,
        documentNumber: d.documentNumber || '',
        documentUrl: d.documentUrl,
        backUrl: d.backUrl || null,
        status: 'pending'
      })),
      status: 'pending',
      submittedAt: new Date()
    }

    let kyc
    if (existing) {
      kyc = await KYC.findOneAndUpdate({ userId: agentId }, kycData, { new: true })
    } else {
      kyc = await KYC.create(kycData)
    }

    await User.findByIdAndUpdate(agentId, { kycStatus: 'pending' })

    try {
      const admins = await User.find({ role: ROLES.SUPER_ADMIN, isActive: true }).select('_id').limit(3)
      await Notification.insertMany(admins.map(a => ({
        userId: a._id,
        title: 'Agent KYC Submitted',
        message: 'An agent has submitted KYC documents for review.',
        type: 'kyc',
        metadata: { agentId, kycId: kyc._id }
      })))
    } catch (e) { /* non-blocking */ }

    return { kyc, message: 'KYC submitted successfully. Under review by admin.' }
  }

  // ─────────────────────────────────────────────────────────────
  // SECTION 5: LEAD MANAGEMENT
  // ─────────────────────────────────────────────────────────────

  async createLead(agentId, leadData) {
    const { name, email, phone, courseInterest, source = 'referral', collegeInterest } = leadData

    if (!name) throw { message: 'Lead name is required.', statusCode: 400 }
    if (!phone && !email) throw { message: 'Either phone or email is required.', statusCode: 400 }

    if (phone || email) {
      const existingQuery = { assignedTo: agentId, isDeleted: false }
      if (phone && email) existingQuery.$or = [{ phone }, { email }]
      else if (phone) existingQuery.phone = phone
      else existingQuery.email = email

      const existing = await Lead.findOne(existingQuery)
      if (existing) throw {
        message: 'A lead with this phone/email already exists in your list.',
        statusCode: 409
      }
    }

    let validCollegeIds = []
    if (collegeInterest && Array.isArray(collegeInterest) && collegeInterest.length > 0) {
      for (const id of collegeInterest) {
        if (!isValidObjectId(id)) throw { message: `Invalid college ID: ${id}`, statusCode: 400 }
      }
      validCollegeIds = collegeInterest
    }

    const lead = await Lead.create({
      name: name.trim(),
      email: email ? email.toLowerCase().trim() : undefined,
      phone: phone ? phone.trim() : undefined,
      source,
      courseInterest: courseInterest || '',
      collegeInterest: validCollegeIds,
      status: 'new',
      assignedTo: agentId,
      notes: []
    })

    return lead
  }

  async getMyLeads(agentId, queryParams) {
    const baseQuery = { assignedTo: agentId, isDeleted: false }

    if (queryParams.status) baseQuery.status = queryParams.status
    if (queryParams.source) baseQuery.source = queryParams.source

    if (queryParams.search) {
      const escaped = queryParams.search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      baseQuery.$or = [
        { name: new RegExp(escaped, 'i') },
        { email: new RegExp(escaped, 'i') },
        { phone: new RegExp(escaped, 'i') }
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
        .populate('collegeInterest', 'name location')
        .sort(sort).skip(skip).limit(limit),
      Lead.countDocuments(filter)
    ])

    let summary = null
    if (!queryParams.page || parseInt(queryParams.page) === 1) {
      const [totalLeads, newLeads, contactedLeads, qualifiedLeads, convertedLeads, lostLeads] = await Promise.all([
        Lead.countDocuments({ assignedTo: agentId, isDeleted: false }),
        Lead.countDocuments({ assignedTo: agentId, status: 'new', isDeleted: false }),
        Lead.countDocuments({ assignedTo: agentId, status: 'contacted', isDeleted: false }),
        Lead.countDocuments({ assignedTo: agentId, status: 'qualified', isDeleted: false }),
        Lead.countDocuments({ assignedTo: agentId, status: 'converted', isDeleted: false }),
        Lead.countDocuments({ assignedTo: agentId, status: 'lost', isDeleted: false })
      ])
      summary = {
        total: totalLeads,
        new: newLeads,
        contacted: contactedLeads,
        qualified: qualifiedLeads,
        converted: convertedLeads,
        lost: lostLeads,
        conversionRate: totalLeads > 0
          ? Math.round((convertedLeads / totalLeads) * 100 * 100) / 100
          : 0
      }
    }

    const result = paginatedResponse(leads, total, queryParams.page, queryParams.limit)
    if (summary) result.summary = summary
    return result
  }

  async updateLeadStatus(agentId, leadId, status, note) {
    if (!isValidObjectId(leadId)) throw { message: 'Invalid lead ID.', statusCode: 400 }

    const validStatuses = ['new', 'contacted', 'qualified', 'converted', 'lost']
    if (!validStatuses.includes(status)) {
      throw { message: `Invalid status. Valid: ${validStatuses.join(', ')}`, statusCode: 400 }
    }

    const lead = await Lead.findOne({ _id: leadId, assignedTo: agentId, isDeleted: false })
    if (!lead) throw { message: 'Lead not found or not assigned to you.', statusCode: 404 }

    lead.status = status
    lead.lastContactedAt = new Date()
    if (status === 'converted') lead.convertedAt = new Date()

    if (note && note.trim()) {
      lead.notes.push({ note: note.trim(), addedBy: agentId, addedAt: new Date() })
    }

    await lead.save()
    return lead
  }

  // ─────────────────────────────────────────────────────────────
  // SECTION 6: COMMISSIONS
  // ─────────────────────────────────────────────────────────────

  async getMyCommissions(agentId, queryParams) {
    const baseQuery = { agentId, isDeleted: false }

    if (queryParams.status) baseQuery.status = queryParams.status
    if (queryParams.startDate || queryParams.endDate) {
      baseQuery.createdAt = {}
      if (queryParams.startDate) baseQuery.createdAt.$gte = new Date(queryParams.startDate)
      if (queryParams.endDate) baseQuery.createdAt.$lte = new Date(queryParams.endDate)
    }

    const { filter, skip, limit, sort } = applyPaginationAndFilter(baseQuery, queryParams)

    const [commissions, total] = await Promise.all([
      Commission.find(filter)
        .populate({
          path: 'applicationId',
          select: 'course status createdAt',
          populate: { path: 'collegeId', select: 'name logo location' }
        })
        .populate('studentId', 'userId')
        .sort({ createdAt: -1 }).skip(skip).limit(limit),
      Commission.countDocuments(filter)
    ])

    const formatted = await Promise.all(commissions.map(async (comm) => {
      const obj = comm.toObject()
      let studentName = 'Unknown'
      if (obj.studentId?.userId) {
        const u = await User.findById(obj.studentId.userId).select('name')
        studentName = u?.name || 'Unknown'
      }
      return { ...obj, studentName }
    }))

    let summary = null
    if (!queryParams.page || parseInt(queryParams.page) === 1) {
      const commissionStats = await Commission.aggregate([
        { $match: { agentId: new mongoose.Types.ObjectId(agentId), isDeleted: false } },
        { $group: { _id: '$status', count: { $sum: 1 }, amount: { $sum: '$amount' } } }
      ])
      const statsMap = {}
      commissionStats.forEach(s => { statsMap[s._id] = { count: s.count, amount: s.amount } })
      summary = {
        pending:   { count: statsMap.pending?.count   || 0, amount: statsMap.pending?.amount   || 0 },
        approved:  { count: statsMap.approved?.count  || 0, amount: statsMap.approved?.amount  || 0 },
        paid:      { count: statsMap.paid?.count      || 0, amount: statsMap.paid?.amount      || 0 },
        rejected:  { count: statsMap.rejected?.count  || 0, amount: statsMap.rejected?.amount  || 0 },
        totalEarned: (statsMap.paid?.amount || 0) + (statsMap.approved?.amount || 0)
      }
    }

    const result = paginatedResponse(formatted, total, queryParams.page, queryParams.limit)
    if (summary) result.summary = summary
    return result
  }

  // ─────────────────────────────────────────────────────────────
  // SECTION 7: EARNINGS DASHBOARD
  // ─────────────────────────────────────────────────────────────

  async getMyEarnings(agentId, queryParams) {
    const now = new Date()
    const startDate = queryParams.startDate
      ? new Date(queryParams.startDate)
      : new Date(now.getFullYear(), now.getMonth() - 5, 1)
    const endDate = queryParams.endDate ? new Date(queryParams.endDate) : now

    let wallet = await Wallet.findOne({ userId: agentId })
    if (!wallet) {
      wallet = await Wallet.create({ userId: agentId, balance: 0, totalEarned: 0, totalWithdrawn: 0, currency: 'INR' })
    }

    const commissionsByStatus = await Commission.aggregate([
      { $match: { agentId: new mongoose.Types.ObjectId(agentId), isDeleted: false, createdAt: { $gte: startDate, $lte: endDate } } },
      { $group: { _id: '$status', count: { $sum: 1 }, amount: { $sum: '$amount' } } }
    ])

    const statusMap = {}
    commissionsByStatus.forEach(s => { statusMap[s._id] = { count: s.count, amount: s.amount } })

    const monthlyEarnings = await Commission.aggregate([
      {
        $match: {
          agentId: new mongoose.Types.ObjectId(agentId),
          status: { $in: ['approved', 'paid'] },
          isDeleted: false,
          createdAt: { $gte: startDate, $lte: endDate }
        }
      },
      { $group: { _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } }, amount: { $sum: '$amount' }, count: { $sum: 1 } } },
      { $sort: { _id: 1 } }
    ])

    const recentPayouts = await Withdrawal.find({ userId: agentId, isDeleted: false })
      .sort({ createdAt: -1 }).limit(5)

    let tdsSettings = { tdsEnabled: false, tdsPercentage: 0 }
    try {
      const settings = await CommissionSettings.findOne({ key: 'commission' })
      if (settings) tdsSettings = { tdsEnabled: settings.tdsEnabled || false, tdsPercentage: settings.tdsPercentage || 0 }
    } catch (e) {}

    const grossEarnings = (statusMap.paid?.amount || 0) + (statusMap.approved?.amount || 0)
    const tdsAmount = tdsSettings.tdsEnabled ? Math.round(grossEarnings * tdsSettings.tdsPercentage / 100) : 0
    const netEarnings = grossEarnings - tdsAmount

    return {
      wallet: {
        balance: wallet.balance,
        totalEarned: wallet.totalEarned,
        totalWithdrawn: wallet.totalWithdrawn,
        currency: wallet.currency
      },
      earnings: {
        gross: grossEarnings,
        tds: tdsAmount,
        net: netEarnings,
        pending: statusMap.pending?.amount || 0,
        rejected: statusMap.rejected?.amount || 0
      },
      tdsSettings,
      monthlyTrend: monthlyEarnings,
      recentPayouts,
      period: { startDate, endDate }
    }
  }

  // ─────────────────────────────────────────────────────────────
  // SECTION 8: WALLET
  // ─────────────────────────────────────────────────────────────

  async getMyWallet(agentId) {
    let wallet = await Wallet.findOne({ userId: agentId })
    if (!wallet) {
      wallet = await Wallet.create({ userId: agentId, balance: 0, totalEarned: 0, totalWithdrawn: 0, currency: 'INR' })
    }

    const recentTransactions = await Transaction.find({ userId: agentId, isDeleted: false })
      .sort({ createdAt: -1 }).limit(10)

    const pendingWithdrawals = await Withdrawal.aggregate([
      { $match: { userId: new mongoose.Types.ObjectId(agentId), status: 'pending', isDeleted: false } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ])
    const pendingAmount = pendingWithdrawals[0]?.total || 0

    let minPayoutAmount = 500
    try {
      const settings = await CommissionSettings.findOne({ key: 'commission' })
      if (settings?.minPayoutAmount) minPayoutAmount = settings.minPayoutAmount
    } catch (e) {}

    return {
      wallet: {
        balance: wallet.balance,
        totalEarned: wallet.totalEarned,
        totalWithdrawn: wallet.totalWithdrawn,
        currency: wallet.currency,
        availableForWithdrawal: Math.max(0, wallet.balance - pendingAmount),
        pendingWithdrawalAmount: pendingAmount
      },
      minPayoutAmount,
      recentTransactions
    }
  }

  // ─────────────────────────────────────────────────────────────
  // SECTION 9: PAYOUT / WITHDRAWAL
  // ─────────────────────────────────────────────────────────────

  async requestPayout(agentId, payoutData) {
    const { amount, bankDetails, upiId } = payoutData

    if (!amount || isNaN(amount) || amount <= 0) {
      throw { message: 'Valid payout amount is required.', statusCode: 400 }
    }

    const hasBankDetails = bankDetails?.accountNumber && bankDetails?.ifsc
      && bankDetails?.accountName && bankDetails?.bankName
    const hasUpi = upiId && upiId.trim().length > 0

    if (!hasBankDetails && !hasUpi) {
      throw {
        message: 'Either complete bank details (accountNumber, IFSC, accountName, bankName) or UPI ID is required.',
        statusCode: 400
      }
    }

    let minPayoutAmount = 500
    let maxPayoutAmount = 100000
    try {
      const settings = await CommissionSettings.findOne({ key: 'commission' })
      if (settings) {
        minPayoutAmount = settings.minPayoutAmount || 500
        maxPayoutAmount = settings.maxPayoutAmount || 100000
      }
    } catch (e) {}

    if (amount < minPayoutAmount) {
      throw { message: `Minimum payout amount is ₹${minPayoutAmount}.`, statusCode: 400 }
    }
    if (amount > maxPayoutAmount) {
      throw { message: `Maximum payout amount is ₹${maxPayoutAmount} per request.`, statusCode: 400 }
    }

    const wallet = await Wallet.findOne({ userId: agentId })
    if (!wallet) throw { message: 'Wallet not found.', statusCode: 404 }

    const pendingAgg = await Withdrawal.aggregate([
      { $match: { userId: new mongoose.Types.ObjectId(agentId), status: { $in: ['pending', 'approved'] }, isDeleted: false } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ])
    const pendingAmount = pendingAgg[0]?.total || 0
    const availableBalance = wallet.balance - pendingAmount

    if (amount > availableBalance) {
      throw {
        message: `Insufficient balance. Available: ₹${availableBalance}. Requested: ₹${amount}.`,
        statusCode: 400
      }
    }

    const existingPending = await Withdrawal.findOne({ userId: agentId, status: 'pending', isDeleted: false })
    if (existingPending) {
      throw {
        message: 'You already have a pending payout request. Please wait for it to be processed.',
        statusCode: 422
      }
    }

    const withdrawal = await Withdrawal.create({
      userId: agentId,
      amount: parseFloat(amount),
      status: 'pending',
      bankDetails: hasBankDetails ? {
        accountNumber: bankDetails.accountNumber.trim(),
        ifsc: bankDetails.ifsc.trim().toUpperCase(),
        accountName: bankDetails.accountName.trim(),
        bankName: bankDetails.bankName.trim()
      } : undefined,
      upiId: hasUpi ? upiId.trim() : undefined
    })

    try {
      const admins = await User.find({ role: ROLES.SUPER_ADMIN, isActive: true }).select('_id').limit(3)
      await Notification.insertMany(admins.map(a => ({
        userId: a._id,
        title: 'Agent Payout Request',
        message: `Agent requested payout of ₹${amount}. Please review.`,
        type: 'payment',
        metadata: { agentId, withdrawalId: withdrawal._id, amount }
      })))
    } catch (e) {}

    try {
      await Notification.create({
        userId: agentId,
        title: 'Payout Request Submitted',
        message: `Your payout request of ₹${amount} has been submitted. Processing time: 2-5 business days.`,
        type: 'payment',
        metadata: { withdrawalId: withdrawal._id, amount }
      })
    } catch (e) {}

    try {
      await AuditLog.create({
        userId: agentId,
        action: AUDIT_ACTIONS.CREATED,
        type: AUDIT_TYPES.PAYMENTS,
        metadata: { type: 'withdrawal_request', amount, withdrawalId: withdrawal._id },
        ipAddress: 'system'
      })
    } catch (e) {}

    return {
      withdrawal,
      message: `Payout request of ₹${amount} submitted. Expected processing: 2-5 business days.`
    }
  }

  async getMyPayoutHistory(agentId, queryParams) {
    const baseQuery = { userId: agentId, isDeleted: false }
    if (queryParams.status) baseQuery.status = queryParams.status

    const { filter, skip, limit, sort } = applyPaginationAndFilter(baseQuery, queryParams)

    const [withdrawals, total] = await Promise.all([
      Withdrawal.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
      Withdrawal.countDocuments(filter)
    ])

    let summary = null
    if (!queryParams.page || parseInt(queryParams.page) === 1) {
      const stats = await Withdrawal.aggregate([
        { $match: { userId: new mongoose.Types.ObjectId(agentId), isDeleted: false } },
        { $group: { _id: '$status', count: { $sum: 1 }, amount: { $sum: '$amount' } } }
      ])
      const sMap = {}
      stats.forEach(s => { sMap[s._id] = { count: s.count, amount: s.amount } })
      summary = {
        pending:   { count: sMap.pending?.count   || 0, amount: sMap.pending?.amount   || 0 },
        approved:  { count: sMap.approved?.count  || 0, amount: sMap.approved?.amount  || 0 },
        processed: { count: sMap.processed?.count || 0, amount: sMap.processed?.amount || 0 },
        rejected:  { count: sMap.rejected?.count  || 0, amount: sMap.rejected?.amount  || 0 },
        totalPaid: sMap.processed?.amount || 0
      }
    }

    const result = paginatedResponse(withdrawals, total, queryParams.page, queryParams.limit)
    if (summary) result.summary = summary
    return result
  }

  async cancelPayoutRequest(agentId, withdrawalId) {
    if (!isValidObjectId(withdrawalId)) throw { message: 'Invalid withdrawal ID.', statusCode: 400 }

    const withdrawal = await Withdrawal.findOne({
      _id: withdrawalId,
      userId: agentId,
      status: 'pending',
      isDeleted: false
    })
    if (!withdrawal) throw {
      message: 'Pending payout request not found. Only pending requests can be cancelled.',
      statusCode: 404
    }

    withdrawal.status = 'rejected'
    withdrawal.rejectionReason = 'Cancelled by agent'
    await withdrawal.save()

    return { message: 'Payout request cancelled successfully.', withdrawalId }
  }

  // ─────────────────────────────────────────────────────────────
  // SECTION 10: DASHBOARD
  // ─────────────────────────────────────────────────────────────

  async getMyDashboard(agentId) {
    const now = new Date()
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)

    let wallet = await Wallet.findOne({ userId: agentId })
    if (!wallet) {
      wallet = await Wallet.create({ userId: agentId, balance: 0, totalEarned: 0, totalWithdrawn: 0, currency: 'INR' })
    }

    const [
      totalStudents, newStudentsThisMonth,
      totalLeads, convertedLeads, newLeadsThisMonth,
      totalCommissions, pendingCommissions, paidCommissionsThisMonth,
      pendingPayouts, kycRecord, unreadNotifications
    ] = await Promise.all([
      Student.countDocuments({ referredBy: agentId, isDeleted: false }),
      Student.countDocuments({ referredBy: agentId, isDeleted: false, createdAt: { $gte: startOfMonth } }),
      Lead.countDocuments({ assignedTo: agentId, isDeleted: false }),
      Lead.countDocuments({ assignedTo: agentId, status: 'converted', isDeleted: false }),
      Lead.countDocuments({ assignedTo: agentId, isDeleted: false, createdAt: { $gte: startOfMonth } }),
      Commission.countDocuments({ agentId, isDeleted: false }),
      Commission.aggregate([
        { $match: { agentId: new mongoose.Types.ObjectId(agentId), status: 'pending', isDeleted: false } },
        { $group: { _id: null, count: { $sum: 1 }, amount: { $sum: '$amount' } } }
      ]),
      Commission.aggregate([
        { $match: { agentId: new mongoose.Types.ObjectId(agentId), status: { $in: ['approved', 'paid'] }, isDeleted: false, createdAt: { $gte: startOfMonth } } },
        { $group: { _id: null, amount: { $sum: '$amount' } } }
      ]),
      Withdrawal.countDocuments({ userId: agentId, status: 'pending', isDeleted: false }),
      KYC.findOne({ userId: agentId }).select('status'),
      Notification.countDocuments({ userId: agentId, isRead: false, isDeleted: false })
    ])

    const recentStudents = await Student.find({ referredBy: agentId, isDeleted: false })
      .populate('userId', 'name email avatar kycStatus')
      .sort({ createdAt: -1 }).limit(5)

    const recentCommissions = await Commission.find({ agentId, isDeleted: false })
      .populate({ path: 'applicationId', select: 'course', populate: { path: 'collegeId', select: 'name' } })
      .sort({ createdAt: -1 }).limit(5)

    return {
      wallet: {
        balance: wallet.balance,
        totalEarned: wallet.totalEarned,
        totalWithdrawn: wallet.totalWithdrawn
      },
      stats: {
        students: {
          total: totalStudents,
          newThisMonth: newStudentsThisMonth
        },
        leads: {
          total: totalLeads,
          converted: convertedLeads,
          newThisMonth: newLeadsThisMonth,
          conversionRate: totalLeads > 0
            ? Math.round((convertedLeads / totalLeads) * 100 * 100) / 100
            : 0
        },
        commissions: {
          total: totalCommissions,
          pendingCount: pendingCommissions[0]?.count || 0,
          pendingAmount: pendingCommissions[0]?.amount || 0,
          earnedThisMonth: paidCommissionsThisMonth[0]?.amount || 0
        },
        payouts: { pending: pendingPayouts },
        notifications: { unread: unreadNotifications }
      },
      kycStatus: kycRecord?.status || 'not_submitted',
      recentStudents: recentStudents.map(s => ({
        _id: s._id,
        name: s.userId?.name,
        email: s.userId?.email,
        avatar: s.userId?.avatar,
        kycStatus: s.userId?.kycStatus,
        createdAt: s.createdAt
      })),
      recentCommissions: recentCommissions.map(c => ({
        _id: c._id,
        amount: c.amount,
        status: c.status,
        college: c.applicationId?.collegeId?.name,
        course: c.applicationId?.course,
        createdAt: c.createdAt
      }))
    }
  }

  // ─────────────────────────────────────────────────────────────
  // SECTION 11: PERFORMANCE REPORT
  // ─────────────────────────────────────────────────────────────

  async getMyPerformance(agentId, queryParams) {
    const now = new Date()
    const startDate = queryParams.startDate
      ? new Date(queryParams.startDate)
      : new Date(now.getFullYear(), now.getMonth() - 5, 1)
    const endDate = queryParams.endDate ? new Date(queryParams.endDate) : now

    const studentsInPeriod = await Student.find({
      referredBy: agentId, isDeleted: false,
      createdAt: { $gte: startDate, $lte: endDate }
    }).select('_id')

    const studentIds = studentsInPeriod.map(s => s._id)

    const applications = await Application.find({
      studentId: { $in: studentIds }, isDeleted: false
    }).select('status createdAt')

    const [commissionEarnings, leadStats, monthlyStudents, monthlyEarnings] = await Promise.all([
      Commission.aggregate([
        { $match: { agentId: new mongoose.Types.ObjectId(agentId), isDeleted: false, createdAt: { $gte: startDate, $lte: endDate } } },
        { $group: { _id: '$status', count: { $sum: 1 }, amount: { $sum: '$amount' } } }
      ]),
      Lead.aggregate([
        { $match: { assignedTo: new mongoose.Types.ObjectId(agentId), isDeleted: false, createdAt: { $gte: startDate, $lte: endDate } } },
        { $group: { _id: '$status', count: { $sum: 1 } } }
      ]),
      Student.aggregate([
        { $match: { referredBy: new mongoose.Types.ObjectId(agentId), isDeleted: false, createdAt: { $gte: startDate, $lte: endDate } } },
        { $group: { _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } }, count: { $sum: 1 } } },
        { $sort: { _id: 1 } }
      ]),
      Commission.aggregate([
        { $match: { agentId: new mongoose.Types.ObjectId(agentId), status: { $in: ['approved', 'paid'] }, isDeleted: false, createdAt: { $gte: startDate, $lte: endDate } } },
        { $group: { _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } }, amount: { $sum: '$amount' }, count: { $sum: 1 } } },
        { $sort: { _id: 1 } }
      ])
    ])

    const earningMap = {}
    commissionEarnings.forEach(e => { earningMap[e._id] = { count: e.count, amount: e.amount } })

    const leadMap = {}
    leadStats.forEach(l => { leadMap[l._id] = l.count })
    const totalLeads = Object.values(leadMap).reduce((a, b) => a + b, 0)

    const approvedApps = applications.filter(a =>
      ['approved', 'admitted', 'enrolled'].includes(a.status)).length

    return {
      period: { startDate, endDate },
      students: { referred: studentsInPeriod.length },
      leads: {
        total: totalLeads,
        new: leadMap['new'] || 0,
        contacted: leadMap['contacted'] || 0,
        qualified: leadMap['qualified'] || 0,
        converted: leadMap['converted'] || 0,
        lost: leadMap['lost'] || 0,
        conversionRate: totalLeads > 0
          ? Math.round(((leadMap['converted'] || 0) / totalLeads) * 100 * 100) / 100
          : 0
      },
      applications: {
        total: applications.length,
        approved: approvedApps,
        conversionRate: applications.length > 0
          ? Math.round((approvedApps / applications.length) * 100 * 100) / 100
          : 0
      },
      commissions: {
        pending:  { count: earningMap.pending?.count  || 0, amount: earningMap.pending?.amount  || 0 },
        approved: { count: earningMap.approved?.count || 0, amount: earningMap.approved?.amount || 0 },
        paid:     { count: earningMap.paid?.count     || 0, amount: earningMap.paid?.amount     || 0 },
        totalEarned: (earningMap.approved?.amount || 0) + (earningMap.paid?.amount || 0)
      },
      monthlyTrend: {
        students: monthlyStudents,
        earnings: monthlyEarnings
      }
    }
  }

  // ─────────────────────────────────────────────────────────────
  // SECTION 12: NOTIFICATIONS
  // ─────────────────────────────────────────────────────────────

  async getMyNotifications(agentId, queryParams) {
    const baseQuery = { userId: agentId, isDeleted: false }
    if (queryParams.status === 'unread') baseQuery.isRead = false
    if (queryParams.status === 'read') baseQuery.isRead = true
    if (queryParams.type) baseQuery.type = queryParams.type

    const { filter, skip, limit } = applyPaginationAndFilter(baseQuery, queryParams)

    const [notifications, total] = await Promise.all([
      Notification.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
      Notification.countDocuments(filter)
    ])

    const unreadCount = await Notification.countDocuments({ userId: agentId, isRead: false, isDeleted: false })

    const result = paginatedResponse(notifications, total, queryParams.page, queryParams.limit)
    result.unreadCount = unreadCount
    return result
  }

  async markNotificationRead(agentId, notificationId) {
    if (!isValidObjectId(notificationId)) throw { message: 'Invalid notification ID.', statusCode: 400 }

    const notification = await Notification.findOneAndUpdate(
      { _id: notificationId, userId: agentId },
      { isRead: true, readAt: new Date() },
      { new: true }
    )
    if (!notification) throw { message: 'Notification not found.', statusCode: 404 }
    return notification
  }

  async markAllNotificationsRead(agentId) {
    await Notification.updateMany(
      { userId: agentId, isRead: false, isDeleted: false },
      { isRead: true, readAt: new Date() }
    )
    return { message: 'All notifications marked as read.' }
  }
}

module.exports = new AgentService()
