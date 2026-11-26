// src/shared-services/whatsapp.service.js
// Stub service — logs all calls without crashing.
// TODO: Replace the send() method body with Twilio or Meta WhatsApp Business API.
const logger = require('../config/logger')

class WhatsAppService {
  /**
   * Base send method. Currently a stub — logs and skips.
   * To go live, replace this body with Twilio or Meta API calls.
   *
   * @param {string} phone     - Recipient phone number (with country code, e.g. +919876543210)
   * @param {string} template  - WhatsApp template name registered in your BSP account
   * @param {Object} vars      - Template variable substitutions
   * @param {string} message   - Fallback plain-text message for logging
   */
  async send(phone, template, vars, message) {
    logger.warn(
      `[WhatsApp] Service not configured. Skipping message to ${phone} | Template: "${template}" | Message: "${message}"`
    )

    // ── PRODUCTION INTEGRATION ──────────────────────────────────────────────
    // Uncomment and fill in when you have Twilio or Meta WhatsApp Business API:
    //
    // Using Twilio:
    // const client = require('twilio')(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN)
    // await client.messages.create({
    //   from: `whatsapp:${process.env.TWILIO_WHATSAPP_FROM}`,
    //   to: `whatsapp:${phone}`,
    //   body: message,
    // })
    //
    // Using Meta Cloud API:
    // await fetch(`https://graph.facebook.com/v18.0/${process.env.META_PHONE_NUMBER_ID}/messages`, {
    //   method: 'POST',
    //   headers: {
    //     'Authorization': `Bearer ${process.env.META_WHATSAPP_TOKEN}`,
    //     'Content-Type': 'application/json',
    //   },
    //   body: JSON.stringify({
    //     messaging_product: 'whatsapp',
    //     to: phone,
    //     type: 'template',
    //     template: { name: template, language: { code: 'en' }, components: [...] },
    //   }),
    // })
    // ────────────────────────────────────────────────────────────────────────

    return { skipped: true, phone, template }
  }

  /**
   * Send a payout alert to an agent / college user
   */
  async sendPayoutAlert(phone, name, amount, referenceId) {
    return this.send(
      phone,
      'payout_alert',
      { name, amount: `₹${amount}`, ref: referenceId },
      `Dear ${name}, your payout of ₹${amount} has been processed. Ref: ${referenceId}`
    )
  }

  /**
   * Send bulk message to multiple recipients (college communication)
   * @param {string} phone
   * @param {string} name
   * @param {string} message
   * @param {string} collegeName
   */
  /**
   * [Point C & D] Send welcome WhatsApp to student on inquiry/lead submission
   */
  async sendLeadWelcome(phone, name, courseInterest) {
    return this.send(
      phone,
      'student_welcome_inquiry',
      { name, course: courseInterest || 'college courses' },
      `Hi ${name || 'Student'}, thank you for contacting CollegeLauncher! We have received your inquiry for ${courseInterest || 'college admissions'}. Our expert counselor will call you shortly.`
    )
  }

  /**
   * [Point D] Send payment confirmation & receipt link via WhatsApp
   */
  async sendPaymentReceipt(phone, name, amount, applicationId) {
    const trackUrl = `${process.env.FRONTEND_URL || 'https://collegelauncher.in'}/application/track`
    return this.send(
      phone,
      'student_payment_receipt',
      { name, amount: `₹${amount}`, appId: applicationId || '' },
      `Dear ${name}, your payment of ₹${amount} for application #${applicationId || 'N/A'} was successful! Track your status here: ${trackUrl} - CollegeLauncher`
    )
  }

  /**
   * [Point E] Send follow-up summary to student after counselor consultation
   */
  async sendFollowUpSummary(phone, name, counselorName, nextDate) {
    const nextStr = nextDate ? ` Next follow-up is scheduled for ${new Date(nextDate).toLocaleDateString('en-IN')}.` : ''
    return this.send(
      phone,
      'counselor_followup_summary',
      { name, counselor: counselorName },
      `Hi ${name}, thank you for speaking with our senior counselor ${counselorName}.${nextStr} Feel free to reach out if you have further questions. - CollegeLauncher`
    )
  }

  /**
   * [Point E] Send reminder to student on the date requested by student
   */
  async sendFollowUpReminder(phone, name, counselorName) {
    return this.send(
      phone,
      'counseling_date_reminder',
      { name, counselor: counselorName },
      `⏰ Reminder: Hi ${name}, your college counseling consultation with ${counselorName || 'CollegeLauncher'} is scheduled for today. Please be ready for our call!`
    )
  }

  /**
   * [Point F] Send admission deadline alert via WhatsApp
   */
  async sendAdmissionDeadline(phone, name, collegeName, courseName, deadlineDate) {
    const applyUrl = `${process.env.FRONTEND_URL || 'https://collegelauncher.in'}/apply`
    return this.send(
      phone,
      'admission_deadline_alert',
      { name, college: collegeName, course: courseName, date: deadlineDate },
      `⚠️ Admission Alert: Hi ${name}, last date to apply for ${courseName} at ${collegeName} is ${new Date(deadlineDate).toLocaleDateString('en-IN')}! Apply now: ${applyUrl}`
    )
  }

  /**
   * [Point G] Send congratulations WhatsApp message on Deal Won / Admission Confirmed
   */
  async sendDealWon(phone, name, collegeName, courseName) {
    return this.send(
      phone,
      'admission_confirmed_deal_won',
      { name, college: collegeName, course: courseName },
      `🎉 Congratulations ${name}! Your admission for ${courseName} at ${collegeName} is officially confirmed. Thank you for choosing CollegeLauncher as your education partner! 🎓`
    )
  }
}

module.exports = new WhatsAppService()
