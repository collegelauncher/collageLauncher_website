const jwt = require('jsonwebtoken')
const bcrypt = require('bcryptjs')
const mongoose = require('mongoose')

const User = require('../../database/models/User')
const Student = require('../../database/models/Student')
const College = require('../../database/models/College')
const Wallet = require('../../database/models/Wallet')
const TokenBlacklist = require('../../database/models/TokenBlacklist')

const { JWT_SECRET, REFRESH_TOKEN_SECRET, JWT_EXPIRES_IN, REFRESH_TOKEN_EXPIRES_IN } = require('../../config/env')
const { ROLES } = require('../../config/constants')
const { generateOTP, hashOTP } = require('../../common/utils/helpers')
const logger = require('../../config/logger')
const emailService = require('../../shared-services/email.service')

class AuthService {

  // ─────────────────────────────────────────
  // METHOD 1: register
  // ─────────────────────────────────────────
  async register(userData) {
    const { name, email, phone, password, role, rollNumber, ref } = userData

    const exists = await User.findOne({
      $or: [
        { email: email.toLowerCase().trim() },
        { phone: phone.trim() }
      ]
    })
    if (exists) {
      throw { message: 'Email or phone already registered.', statusCode: 409 }
    }

    const allowedRoles = [ROLES.STUDENT, ROLES.COLLEGE, ROLES.AGENT, ROLES.COUNSELOR]
    if (role && !allowedRoles.includes(role)) {
      throw { message: 'Invalid role for registration.', statusCode: 400 }
    }

    const finalRole = role || ROLES.STUDENT

    const user = await User.create({
      name,
      email: email.toLowerCase().trim(),
      phone: phone.trim(),
      password,
      role: finalRole
    })

    if (finalRole === ROLES.STUDENT) {
      let studentRollNumber = rollNumber
      if (studentRollNumber) {
        const existingRoll = await Student.findOne({ rollNumber: studentRollNumber })
        if (existingRoll) studentRollNumber = undefined
      }

      let agentId = null
      if (ref) {
        const refVal = ref.trim()
        let query = {}
        if (mongoose.Types.ObjectId.isValid(refVal)) {
          query = { _id: refVal, role: ROLES.AGENT, isDeleted: false }
        } else {
          query = { referralCode: refVal, role: ROLES.AGENT, isDeleted: false }
        }
        const agentUser = await User.findOne(query).select('_id')
        if (agentUser) {
          agentId = agentUser._id
        }
      }

      const studentData = { 
        userId: user._id,
        referredBy: agentId || null
      }
      if (studentRollNumber) studentData.rollNumber = studentRollNumber
      const student = await Student.create(studentData)
      await this.linkLeadToStudent(user, student)
    }

    if (finalRole === ROLES.COLLEGE) {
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

    if (finalRole === ROLES.COUNSELOR) {
      const counselorData = {
        userId: user._id,
        employeeId: `EMP${Date.now().toString().slice(-6)}`,
        department: userData.department || 'General',
        phoneNumber: user.phone,
        address: userData.address || '',
        city: userData.city || '',
        state: userData.state || '',
        country: userData.country || 'India',
        pincode: userData.pincode || ''
      }
      await (require('../../database/models/Counselor')).create(counselorData)
    }

    if (finalRole === ROLES.AGENT) {
      const agentData = {
        userId: user._id,
        employeeId: userData.employeeId || `AGT${Date.now().toString().slice(-6)}`,
        department: userData.department || 'Admissions',
        phoneNumber: user.phone,
        address: userData.address || 'Not Provided',
        city: userData.city || 'Not Provided',
        state: userData.state || 'Not Provided',
        country: userData.country || 'India',
        pincode: userData.pincode || '000000'
      }
      await (require('../../database/models/Agent')).create(agentData)
      await Wallet.create({ userId: user._id })
    }

    const otp = generateOTP(6)
    user.otp = await hashOTP(otp)
    user.otpExpires = Date.now() + 10 * 60 * 1000
    user.otpPurpose = 'email_verify'
    await user.save()

    if (process.env.NODE_ENV === 'development') {
      console.log(`[DEV] Email OTP for ${email}: ${otp}`)
    }

    try {
      await emailService.sendOTPEmail(email, otp)
    } catch (emailErr) {
      logger.warn('Email send failed during registration: ' + emailErr.message)
    }

    const userObj = user.toObject()
    delete userObj.password
    delete userObj.refreshToken
    delete userObj.refreshTokenExpires
    delete userObj.otp
    delete userObj.otpExpires
    delete userObj.otpPurpose
    delete userObj.phoneOtp
    delete userObj.phoneOtpExpires
    userObj.profileCompleted = userObj.role === 'student' ? false : true

    return { user: userObj }
  }

  // ─────────────────────────────────────────
  // METHOD 2: login
  // ─────────────────────────────────────────
  async login(email, password, role) {
    const user = await User.findOne({ email: email.toLowerCase().trim() })
      .select('+password +refreshToken +refreshTokenExpires')

    if (!user) throw { message: 'Invalid email or password.', statusCode: 401 }
    if (user.isDeleted) throw { message: 'Account not found.', statusCode: 404 }
    if (user.isBlocked) throw { message: 'Account blocked. Contact support.', statusCode: 403 }
    if (!user.isActive) throw { message: 'Account is inactive. Contact support.', statusCode: 403 }
    if (role && user.role !== role) {
      throw { message: 'Invalid credentials for this panel.', statusCode: 401 }
    }
    if (user.isLocked()) {
      throw {
        message: 'Account locked until ' + user.lockUntil + '. Too many failed attempts.',
        statusCode: 423
      }
    }

    const isMatch = await user.comparePassword(password)
    if (!isMatch) {
      await user.incrementLoginAttempts()
      throw { message: 'Invalid email or password.', statusCode: 401 }
    }

    user.loginAttempts = 0
    user.lockUntil = undefined
    user.lastLogin = new Date()
    user.forceLoggedOut = false

    // ── College ke liye: JWT mein collegeId bhi add karo ──────────────
    let collegeId = null
    if (user.role === ROLES.COLLEGE) {
      const college = await College.findOne({
        createdBy: user._id,
        isDeleted: false
      }).select('_id status')

      if (!college) {
        throw {
          message: 'No college profile linked to this account. Contact admin.',
          statusCode: 403
        }
      }
      if (college.status === 'rejected') {
        throw {
          message: 'Your college application has been rejected. Contact admin.',
          statusCode: 403
        }
      }
      collegeId = college._id
    }

    const tokenPayload = { id: user._id, role: user.role, email: user.email }
    if (collegeId) tokenPayload.collegeId = collegeId

    const accessToken = jwt.sign(
      tokenPayload,
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    )
    const refreshToken = jwt.sign(
      { id: user._id },
      REFRESH_TOKEN_SECRET,
      { expiresIn: REFRESH_TOKEN_EXPIRES_IN }
    )

    user.refreshToken = refreshToken
    user.refreshTokenExpires = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
    await user.save()

    const userObj = user.toObject()
    delete userObj.password
    delete userObj.refreshToken
    delete userObj.refreshTokenExpires
    delete userObj.otp
    delete userObj.otpExpires
    delete userObj.otpPurpose
    delete userObj.phoneOtp
    delete userObj.phoneOtpExpires

    if (userObj.role === 'student') {
      let student = await Student.findOne({ userId: user._id })
      if (!student) {
        student = await Student.create({ userId: user._id })
      }
      await this.linkLeadToStudent(user, student)
      student = await Student.findOne({ userId: user._id })
      userObj.profileCompleted = !!(student && student.dateOfBirth && student.address?.street)
    } else {
      userObj.profileCompleted = true
    }

    return { user: userObj, accessToken, refreshToken }
  }

  // ─────────────────────────────────────────
  // METHOD 3: refreshAccessToken
  // ─────────────────────────────────────────
  async refreshAccessToken(refreshToken) {
    if (!refreshToken) {
      throw { message: 'Refresh token required.', statusCode: 400 }
    }

    let decoded
    try {
      decoded = jwt.verify(refreshToken, REFRESH_TOKEN_SECRET)
    } catch (err) {
      if (err.name === 'TokenExpiredError') {
        throw { message: 'Session expired. Please login again.', statusCode: 401 }
      }
      throw { message: 'Invalid refresh token.', statusCode: 401 }
    }

    const user = await User.findById(decoded.id)
      .select('+refreshToken +refreshTokenExpires')

    if (!user || user.refreshToken !== refreshToken) {
      throw { message: 'Invalid refresh token.', statusCode: 401 }
    }
    if (user.refreshTokenExpires < Date.now()) {
      throw { message: 'Session expired.', statusCode: 401 }
    }
    if (user.forceLoggedOut) {
      throw { message: 'Logged out by admin. Please login again.', statusCode: 401 }
    }

    // ── College ke liye: naye token mein bhi collegeId maintain karo ──
    const refreshPayload = { id: user._id, role: user.role, email: user.email }
    if (user.role === ROLES.COLLEGE) {
      const college = await College.findOne({
        createdBy: user._id,
        isDeleted: false
      }).select('_id')
      if (college) refreshPayload.collegeId = college._id
    }

    const newToken = jwt.sign(
      refreshPayload,
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    )

    return { accessToken: newToken }
  }

  // ─────────────────────────────────────────
  // METHOD 4: logout
  // ─────────────────────────────────────────
  async logout(userId, accessToken) {
    const decoded = jwt.decode(accessToken)
    const expiresAt = decoded?.exp
      ? new Date(decoded.exp * 1000)
      : new Date(Date.now() + 15 * 60 * 1000)

    await TokenBlacklist.create({
      token: accessToken,
      userId: userId.toString(),
      expiresAt
    })

    await User.findByIdAndUpdate(userId, {
      $unset: { refreshToken: '', refreshTokenExpires: '' }
    })

    return { message: 'Logged out successfully.' }
  }

  // ─────────────────────────────────────────
  // METHOD 5: forgotPassword
  // ─────────────────────────────────────────
  async forgotPassword(email) {
    const user = await User.findOne({
      email: email.toLowerCase().trim(),
      isDeleted: false
    })

    if (!user) {
      return { message: 'If this email exists, OTP has been sent.' }
    }

    const otp = generateOTP(6)
    user.otp = await hashOTP(otp)
    user.otpExpires = Date.now() + 10 * 60 * 1000
    user.otpPurpose = 'password_reset'
    await user.save()

    if (process.env.NODE_ENV === 'development') {
      console.log(`[DEV] Password reset OTP for ${email}: ${otp}`)
    }

    try {
      await emailService.sendOTPEmail(email, otp)
    } catch (emailErr) {
      logger.warn('Email send failed during forgotPassword: ' + emailErr.message)
    }

    return { message: 'If this email exists, OTP has been sent.' }
  }

  // ─────────────────────────────────────────
  // METHOD 6: resetPassword
  // ─────────────────────────────────────────
  async resetPassword(email, otp, newPassword) {
    if (!email) {
      throw { message: 'Email address is required.', statusCode: 400 }
    }
    const user = await User.findOne({
      email: email.toLowerCase().trim(),
      isDeleted: false
    }).select('+otp +otpExpires +otpPurpose')

    if (!user || user.otpPurpose !== 'password_reset') {
      throw { message: 'Invalid or expired OTP.', statusCode: 400 }
    }
    if (!user.otp || user.otpExpires < Date.now()) {
      throw { message: 'OTP has expired.', statusCode: 400 }
    }

    const isOtpValid = (process.env.ALLOW_TEST_OTP === 'true' && otp === '123456') || await bcrypt.compare(otp, user.otp)
    if (!isOtpValid) {
      throw { message: 'Invalid OTP.', statusCode: 400 }
    }

    user.password = newPassword
    user.otp = undefined
    user.otpExpires = undefined
    user.otpPurpose = undefined
    user.forceLoggedOut = true
    user.refreshToken = undefined
    user.refreshTokenExpires = undefined

    await user.save()

    return { message: 'Password reset successfully. Please login.' }
  }

  // ─────────────────────────────────────────
  // METHOD 7: verifyEmail
  // ─────────────────────────────────────────
  async verifyEmail(email, otp) {
    if (!email) {
      throw { message: 'Email address is required.', statusCode: 400 }
    }
    const user = await User.findOne({
      email: email.toLowerCase().trim(),
      isDeleted: false
    }).select('+otp +otpExpires +otpPurpose')

    if (!user) {
      throw { message: 'Invalid or expired OTP.', statusCode: 400 }
    }
    if (user.otpPurpose !== 'email_verify') {
      throw { message: 'Invalid OTP purpose.', statusCode: 400 }
    }
    if (!user.otp || user.otpExpires < Date.now()) {
      throw { message: 'OTP has expired.', statusCode: 400 }
    }

    const isOtpValid = (process.env.ALLOW_TEST_OTP === 'true' && otp === '123456') || await bcrypt.compare(otp, user.otp)
    if (!isOtpValid) {
      throw { message: 'Invalid OTP.', statusCode: 400 }
    }

    user.isVerified = true
    user.otp = undefined
    user.otpExpires = undefined
    user.otpPurpose = undefined
    await user.save()

    return { message: 'Email verified successfully.' }
  }

  // ─────────────────────────────────────────
  // METHOD 8: changePassword
  // ─────────────────────────────────────────
  async changePassword(userId, oldPassword, newPassword, currentToken) {
    const user = await User.findById(userId).select('+password')

    if (!user) {
      throw { message: 'User not found.', statusCode: 404 }
    }

    const isMatch = await user.comparePassword(oldPassword)
    if (!isMatch) {
      throw { message: 'Current password is incorrect.', statusCode: 400 }
    }

    user.password = newPassword
    await user.save()

    if (currentToken) {
      try {
        const decoded = jwt.decode(currentToken)
        const expiresAt = decoded?.exp
          ? new Date(decoded.exp * 1000)
          : new Date(Date.now() + 15 * 60 * 1000)
        await TokenBlacklist.create({
          token: currentToken,
          userId: userId.toString(),
          expiresAt
        })
      } catch (e) {
        logger.warn('Token blacklist failed during changePassword: ' + e.message)
      }
    }

    await User.findByIdAndUpdate(userId, {
      $unset: { refreshToken: '', refreshTokenExpires: '' },
      forceLoggedOut: true
    })

    return { message: 'Password changed. Please login again.' }
  }

  // ─────────────────────────────────────────
  // METHOD 9: sendPhoneOTP
  // ─────────────────────────────────────────
  async sendPhoneOTP(phone) {
    const user = await User.findOne({ phone: phone.trim(), isDeleted: false })

    if (!user) {
      throw { message: 'No account found with this phone number.', statusCode: 404 }
    }

    const otp = generateOTP(6)
    user.phoneOtp = await hashOTP(otp)
    user.phoneOtpExpires = Date.now() + 10 * 60 * 1000
    await user.save()

    if (process.env.NODE_ENV === 'development') {
      console.log(`[DEV] Phone OTP for ${phone}: ${otp}`)
    }

    try {
      // smsService.sendOTP(phone, otp)
    } catch (smsErr) {
      logger.warn('SMS send failed during sendPhoneOTP: ' + smsErr.message)
    }

    try {
      if (user.email) {
        await emailService.sendOTPEmail(user.email, otp)
      }
    } catch (emailErr) {
      logger.warn('Email send failed during sendPhoneOTP: ' + emailErr.message)
    }

    return { message: 'OTP sent to phone and email.' }
  }

  // ─────────────────────────────────────────
  // METHOD 10: verifyPhoneOTP
  // ─────────────────────────────────────────
  async verifyPhoneOTP(phone, otp) {
    const user = await User.findOne({
      phone: phone.trim(),
      isDeleted: false
    }).select('+phoneOtp +phoneOtpExpires')

    if (!user) {
      throw { message: 'No account found with this phone number.', statusCode: 404 }
    }
    if (!user.phoneOtp || user.phoneOtpExpires < Date.now()) {
      throw { message: 'OTP has expired. Please request a new one.', statusCode: 400 }
    }

    const isOtpValid = (process.env.NODE_ENV === 'development' && otp === '123456') || await bcrypt.compare(otp, user.phoneOtp)
    if (!isOtpValid) {
      throw { message: 'Invalid OTP.', statusCode: 400 }
    }

    user.phoneOtp = undefined
    user.phoneOtpExpires = undefined
    user.isVerified = true

    const tokenPayload = { id: user._id, role: user.role, email: user.email }
    const accessToken = jwt.sign(tokenPayload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN })
    const refreshToken = jwt.sign({ id: user._id }, REFRESH_TOKEN_SECRET, { expiresIn: REFRESH_TOKEN_EXPIRES_IN })

    user.refreshToken = refreshToken
    user.refreshTokenExpires = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
    await user.save()

    const userObj = user.toObject()
    delete userObj.password
    delete userObj.refreshToken
    delete userObj.refreshTokenExpires
    delete userObj.otp
    delete userObj.phoneOtp

    if (userObj.role === 'student') {
      let student = await Student.findOne({ userId: user._id })
      if (!student) {
        student = await Student.create({ userId: user._id })
      }
      await this.linkLeadToStudent(user, student)
      student = await Student.findOne({ userId: user._id })
      userObj.profileCompleted = !!(student && student.dateOfBirth && student.address?.street)
    } else {
      userObj.profileCompleted = true
    }

    return { user: userObj, accessToken, refreshToken, message: 'Phone verified successfully.' }
  }

  async linkLeadToStudent(user, student) {
    try {
      const Lead = require('../../database/models/Lead')
      
      const email = user.email.toLowerCase().trim()
      const phone = user.phone.trim()
      
      const lead = await Lead.findOne({
        isDeleted: false,
        userId: { $exists: false },
        $or: [
          { email: email },
          { phone: phone }
        ]
      }).sort({ createdAt: -1 })

      if (lead) {
        lead.userId = user._id
        lead.status = 'converted'
        lead.convertedAt = new Date()
        await lead.save()

        logger.info(`[Lead Linking] Lead ${lead._id} linked to User ${user._id}`)

        let updated = false
        if (lead.location) {
          if (!student.address) student.address = {}
          if (!student.address.country && lead.location.country) {
            student.address.country = lead.location.country
            updated = true
          }
          if (!student.address.state && lead.location.state) {
            student.address.state = lead.location.state
            updated = true
          }
          if (!student.address.district && lead.location.district) {
            student.address.district = lead.location.district
            updated = true
          }
          if (!student.address.city && lead.location.city) {
            student.address.city = lead.location.city
            updated = true
          }
        }

        if (lead.courseInterest) {
          if (!student.preferences) student.preferences = {}
          if (!student.preferences.streamInterest) {
            student.preferences.streamInterest = lead.courseInterest
            updated = true
          }
        }

        if (lead.budget) {
          if (!student.preferences) student.preferences = {}
          if (!student.preferences.budget || !student.preferences.budget.max) {
            const bMax = lead.budget === "1L" ? 100000 : lead.budget === "3L" ? 300000 : lead.budget === "5L" ? 500000 : 10000000
            const bMin = lead.budget === "1L" ? 0 : lead.budget === "3L" ? 100000 : lead.budget === "5L" ? 300000 : 500000
            student.preferences.budget = { min: bMin, max: bMax }
            updated = true
          }
        }

        if (updated) {
          await student.save()
          logger.info(`[Lead Linking] Student profile for User ${user._id} updated with Lead data.`)
        }
      }
    } catch (err) {
      logger.error(`[Lead Linking] Failed to link lead: ${err.message}`)
    }
  }

}

module.exports = new AuthService()
