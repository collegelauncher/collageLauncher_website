require('dotenv').config()
const nodemailer = require('nodemailer')
const logger = require('../config/logger')

function getTransporter() {
  const host = (process.env.SMTP_HOST || '').toLowerCase()
  const user = process.env.SMTP_USER
  const pass = process.env.SMTP_PASS
  const port = parseInt(process.env.SMTP_PORT || '465')

  if (!host || !user || !pass || host === 'smtp.example.com' || pass === 'your_email_password') {
    return null
  }

  const isGmail = host.includes('gmail') || user.endsWith('@gmail.com')
  if (isGmail) {
    return nodemailer.createTransport({
      service: 'gmail',
      auth: { user, pass }
    })
  }

  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: port,
    secure: port === 465,
    auth: { user, pass }
  })
}

class EmailService {
  /**
   * Base send method — all other methods call this.
   * In development or when SMTP is unconfigured, it logs and skips.
   */
  async sendEmail(to, subject, html) {
    const transporter = getTransporter()
    if (!transporter) {
      logger.warn(`[Email] SMTP not configured. Skipping email to ${to} | Subject: "${subject}"`)
      if (process.env.NODE_ENV === 'development') {
        console.log(`[DEV] Email would have been sent to: ${to}`)
        console.log(`[DEV] Subject: ${subject}`)
      }
      return { skipped: true }
    }

    try {
      const info = await transporter.sendMail({
        from: `"CollegeLauncher" <${process.env.SMTP_USER}>`,
        to,
        subject,
        html
      })
      logger.info(`[Email] Sent to ${to} | Subject: "${subject}" | MessageId: ${info.messageId}`)
      return info
    } catch (err) {
      logger.error(`[Email] Failed to send to ${to}: ${err.message}`)
      throw err
    }
  }

  /**
   * Send OTP email for registration / forgot-password
   */
  async sendOTPEmail(email, otp) {
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto;">
        <h2 style="color: #1a56db;">Your OTP Code</h2>
        <p>Use the code below to verify your account. It expires in <strong>10 minutes</strong>.</p>
        <div style="font-size: 36px; font-weight: bold; letter-spacing: 8px; color: #1a56db; 
                    background: #f0f4ff; padding: 20px; text-align: center; border-radius: 8px;">
          ${otp}
        </div>
        <p style="color: #6b7280; margin-top: 20px; font-size: 13px;">
          If you did not request this, please ignore this email.
        </p>
      </div>
    `
    return this.sendEmail(email, 'Your CollegeLauncher OTP Code', html)
  }

  /**
   * Application submitted confirmation to student
   */
  async sendApplicationConfirmation(email, studentName, collegeName, course) {
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto;">
        <h2 style="color: #1a56db;">Application Submitted!</h2>
        <p>Dear <strong>${studentName}</strong>,</p>
        <p>Your application to <strong>${collegeName}</strong> for the 
           <strong>${course || 'selected course'}</strong> has been submitted successfully.</p>
        <p>You will be notified once the college reviews your application.</p>
        <p style="color: #6b7280; font-size: 13px;">— CollegeLauncher Team</p>
      </div>
    `
    return this.sendEmail(email, 'Application Submitted — CollegeLauncher', html)
  }

  /**
   * Application status update (approved / rejected / under review)
   */
  async sendApplicationStatusUpdate(email, studentName, collegeName, course, status, remarks) {
    const statusColors = {
      approved: '#16a34a',
      rejected: '#dc2626',
      'under review': '#d97706',
      pending: '#6b7280'
    }
    const color = statusColors[status?.toLowerCase()] || '#1a56db'

    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto;">
        <h2 style="color: ${color};">Application Status Updated</h2>
        <p>Dear <strong>${studentName}</strong>,</p>
        <p>Your application to <strong>${collegeName}</strong> for 
           <strong>${course || 'your course'}</strong> has been updated.</p>
        <p>New Status: <strong style="color: ${color}; text-transform: capitalize;">${status}</strong></p>
        ${remarks ? `<p>Remarks: <em>${remarks}</em></p>` : ''}
        <p style="color: #6b7280; font-size: 13px;">— CollegeLauncher Team</p>
      </div>
    `
    return this.sendEmail(email, `Application Update: ${status} — CollegeLauncher`, html)
  }

  /**
   * Welcome email for new counselors / students
   */
  async sendWelcomeEmail(email, name, role) {
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto;">
        <h2 style="color: #1a56db;">Welcome to CollegeLauncher!</h2>
        <p>Dear <strong>${name}</strong>,</p>
        <p>Your ${role || 'account'} has been created successfully. 
           You can now log in and get started.</p>
        <p style="color: #6b7280; font-size: 13px;">— CollegeLauncher Team</p>
      </div>
    `
    return this.sendEmail(email, 'Welcome to CollegeLauncher!', html)
  }

  /**
   * Invoice email with invoice number reference
   */
  async sendInvoiceEmail(email, recipientName, invoiceNumber, amount) {
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto;">
        <h2 style="color: #1a56db;">Invoice Generated</h2>
        <p>Dear <strong>${recipientName || 'User'}</strong>,</p>
        <p>Invoice <strong>#${invoiceNumber}</strong> has been generated for your records.</p>
        ${amount ? `<p>Amount: <strong>₹${amount}</strong></p>` : ''}
        <p>Please log in to CollegeLauncher to view and download your invoice.</p>
        <p style="color: #6b7280; font-size: 13px;">— CollegeLauncher Team</p>
      </div>
    `
    return this.sendEmail(email, `Invoice #${invoiceNumber} — CollegeLauncher`, html)
  }
  /**
   * Send contact query confirmation to user and notification to admin
   */
  async sendContactQueryEmail({ name, email, phone, subject, message, category }) {
    // 1. Send confirmation to user
    const userHtml = `
      <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; line-height: 1.6;">
        <h2 style="color: #1a56db;">We Have Received Your Query</h2>
        <p>Dear <strong>${name}</strong>,</p>
        <p>Thank you for reaching out to us. We have received your query regarding <strong>"${subject || 'General Inquiry'}"</strong>.</p>
        <p>Our team is reviewing it and will get back to you shortly.</p>
        <div style="background: #f9fafb; border: 1px solid #e5e7eb; padding: 15px; border-radius: 8px; margin: 15px 0;">
          <strong>Your Message:</strong><br/>
          <p style="margin: 5px 0 0 0; color: #4b5563; font-style: italic;">"${message}"</p>
        </div>
        <p style="color: #6b7280; font-size: 13px;">— CollegeLauncher Team</p>
      </div>
    `
    try {
      await this.sendEmail(email, 'We received your query — CollegeLauncher', userHtml)
    } catch (err) {
      logger.warn(`Failed to send user query confirmation: ${err.message}`)
    }

    // 2. Send notification to admin
    const adminEmail = process.env.SUPER_ADMIN_EMAIL || 'collegelauncher.in@gmail.com'
    const adminHtml = `
      <div style="font-family: Arial, sans-serif; max-width: 550px; margin: 0 auto; line-height: 1.6;">
        <h2 style="color: #dc2626;">New Contact Query Received</h2>
        <table style="width: 100%; border-collapse: collapse; margin: 15px 0;">
          <tr>
            <td style="padding: 8px; border: 1px solid #e5e7eb; font-weight: bold; width: 120px;">Name</td>
            <td style="padding: 8px; border: 1px solid #e5e7eb;">${name}</td>
          </tr>
          <tr>
            <td style="padding: 8px; border: 1px solid #e5e7eb; font-weight: bold;">Email</td>
            <td style="padding: 8px; border: 1px solid #e5e7eb;">${email}</td>
          </tr>
          <tr>
            <td style="padding: 8px; border: 1px solid #e5e7eb; font-weight: bold;">Phone</td>
            <td style="padding: 8px; border: 1px solid #e5e7eb;">${phone || 'N/A'}</td>
          </tr>
          <tr>
            <td style="padding: 8px; border: 1px solid #e5e7eb; font-weight: bold;">Category</td>
            <td style="padding: 8px; border: 1px solid #e5e7eb; text-transform: capitalize;">${category}</td>
          </tr>
          <tr>
            <td style="padding: 8px; border: 1px solid #e5e7eb; font-weight: bold;">Subject</td>
            <td style="padding: 8px; border: 1px solid #e5e7eb;">${subject || 'N/A'}</td>
          </tr>
        </table>
        <div style="background: #fef2f2; border: 1px solid #fee2e2; padding: 15px; border-radius: 8px;">
          <strong>Message:</strong><br/>
          <p style="margin: 5px 0 0 0; color: #991b1b;">${message}</p>
        </div>
      </div>
    `
    try {
      await this.sendEmail(adminEmail, `[NEW QUERY] ${subject || 'Inquiry'} from ${name}`, adminHtml)
    } catch (err) {
      logger.warn(`Failed to send admin query notification: ${err.message}`)
    }
  }

  /**
   * Thank you email after Lead creation
   */
  async sendLeadThankYouEmail({ name, email, collegeName, courseName }) {
    if (!email) return;
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; line-height: 1.6;">
        <h2 style="color: #1a56db;">Thank You for Your Interest!</h2>
        <p>Dear <strong>${name}</strong>,</p>
        <p>Thank you for submitting your details. Our expert counselors will get in touch with you shortly.</p>
        ${collegeName ? `<p>We noted your interest in <strong>${collegeName}</strong>${courseName ? ` for <strong>${courseName}</strong>` : ''}.</p>` : ''}
        <p>We look forward to helping you launch your college journey.</p>
        <p style="color: #6b7280; font-size: 13px;">— CollegeLauncher Team</p>
      </div>
    `
    try {
      await this.sendEmail(email, 'Thank You from CollegeLauncher', html)
    } catch (err) {
      logger.warn(`Failed to send lead thank you email to ${email}: ${err.message}`)
    }
  }

  /**
   * Send instant Gmail notification to Admin when a Live Chat / website lead is submitted
   */
  async sendAdminNewLeadNotification({ name, email, phone, source, collegeName, courseName, courseInterest, message }) {
    const adminEmail = process.env.SUPER_ADMIN_EMAIL || process.env.ADMIN_EMAIL || 'collegelauncher.in@gmail.com';
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 550px; margin: 0 auto; line-height: 1.6; color: #1e293b;">
        <div style="background: #1c4ecb; padding: 18px 20px; text-align: center; border-radius: 8px 8px 0 0;">
          <h2 style="color: #ffffff; margin: 0; font-size: 20px;">🚀 New Live Chat / Website Lead Received!</h2>
        </div>
        <div style="border: 1px solid #e2e8f0; border-top: none; padding: 20px; border-radius: 0 0 8px 8px; background: #ffffff;">
          <p style="font-size: 15px; font-weight: bold; color: #0f172a; margin-top: 0;">A new lead was submitted via AI Live Chatbot / Website Form:</p>
          <table style="width: 100%; border-collapse: collapse; margin: 15px 0;">
            <tr>
              <td style="padding: 10px; border: 1px solid #e2e8f0; font-weight: bold; background: #f8fafc; width: 130px;">Name</td>
              <td style="padding: 10px; border: 1px solid #e2e8f0; font-weight: bold;">${name || 'N/A'}</td>
            </tr>
            <tr>
              <td style="padding: 10px; border: 1px solid #e2e8f0; font-weight: bold; background: #f8fafc;">Phone</td>
              <td style="padding: 10px; border: 1px solid #e2e8f0; font-weight: bold; color: #1c4ecb;">${phone || 'N/A'}</td>
            </tr>
            <tr>
              <td style="padding: 10px; border: 1px solid #e2e8f0; font-weight: bold; background: #f8fafc;">Email</td>
              <td style="padding: 10px; border: 1px solid #e2e8f0;">${email || 'N/A'}</td>
            </tr>
            <tr>
              <td style="padding: 10px; border: 1px solid #e2e8f0; font-weight: bold; background: #f8fafc;">Course Interest</td>
              <td style="padding: 10px; border: 1px solid #e2e8f0;">${courseInterest || courseName || 'N/A'}</td>
            </tr>
            ${collegeName ? `
            <tr>
              <td style="padding: 10px; border: 1px solid #e2e8f0; font-weight: bold; background: #f8fafc;">College</td>
              <td style="padding: 10px; border: 1px solid #e2e8f0;">${collegeName}</td>
            </tr>` : ''}
            <tr>
              <td style="padding: 10px; border: 1px solid #e2e8f0; font-weight: bold; background: #f8fafc;">Source</td>
              <td style="padding: 10px; border: 1px solid #e2e8f0; text-transform: uppercase; font-size: 12px; font-weight: bold; color: #7c3aed;">${(source || 'website_ai_chatbot').replace(/_/g, ' ')}</td>
            </tr>
          </table>
          ${message ? `
          <div style="background: #f1f5f9; border-left: 4px solid #1c4ecb; padding: 12px; margin-top: 15px; border-radius: 4px;">
            <strong style="color: #334155;">Message / Notes:</strong>
            <p style="margin: 5px 0 0 0; color: #475569;">${message}</p>
          </div>` : ''}
          <div style="margin-top: 20px; text-align: center;">
            <a href="http://localhost:3001/dashboard/leads" style="background: #1c4ecb; color: #ffffff; padding: 10px 20px; border-radius: 6px; text-decoration: none; font-weight: bold; display: inline-block;">View Leads in Admin Panel →</a>
          </div>
        </div>
      </div>
    `;
    try {
      return await this.sendEmail(adminEmail, `[NEW LIVE LEAD] ${name} (${phone}) - ${source || 'AI Chatbot'}`, html);
    } catch (err) {
      logger.warn(`Failed to send admin lead email: ${err.message}`);
      throw err;
    }
  }

  /**
   * [Point A] Send Counselor Login Credentials upon creation by Super Admin
   */
  async sendCounselorCredentials(email, name, password) {
    const loginUrl = `${process.env.FRONTEND_URL || 'https://collegelauncher.in'}/login`;
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 500px; margin: 0 auto; color: #1e293b; line-height: 1.6;">
        <div style="background: #1e40af; padding: 20px; text-align: center; border-radius: 8px 8px 0 0;">
          <h2 style="color: #ffffff; margin: 0;">Welcome to the CollegeLauncher Counseling Team!</h2>
        </div>
        <div style="border: 1px solid #e2e8f0; border-top: none; padding: 24px; border-radius: 0 0 8px 8px; background: #ffffff;">
          <p>Dear <strong>${name}</strong>,</p>
          <p>Your counselor account has been created. Here are your credentials to log in to the Counselor Portal:</p>
          <div style="background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 8px; padding: 16px; margin: 16px 0;">
            <p style="margin: 4px 0;"><strong>Portal URL:</strong> <a href="${loginUrl}" style="color: #1e40af;">${loginUrl}</a></p>
            <p style="margin: 4px 0;"><strong>User ID / Email:</strong> <code style="color: #0f172a; font-weight: bold;">${email}</code></p>
            <p style="margin: 4px 0;"><strong>Temporary Password:</strong> <code style="color: #dc2626; font-weight: bold;">${password}</code></p>
          </div>
          <p style="color: #64748b; font-size: 13px;">Please log in and update your password after your first sign in.</p>
          <div style="text-align: center; margin-top: 20px;">
            <a href="${loginUrl}" style="background: #1e40af; color: #ffffff; padding: 10px 24px; border-radius: 6px; text-decoration: none; font-weight: bold; display: inline-block;">Login to Dashboard →</a>
          </div>
        </div>
      </div>
    `;
    return this.sendEmail(email, 'Your Counselor Account Credentials — CollegeLauncher', html);
  }

  /**
   * [Point C] Send Thank You & Welcome message to student when lead/inquiry is submitted
   */
  async sendLeadThankYouEmail(email, studentName, courseInterest, counselorName) {
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 500px; margin: 0 auto; color: #1e293b; line-height: 1.6;">
        <div style="background: #059669; padding: 20px; text-align: center; border-radius: 8px 8px 0 0;">
          <h2 style="color: #ffffff; margin: 0;">Thank You for Reaching Out!</h2>
        </div>
        <div style="border: 1px solid #e2e8f0; border-top: none; padding: 24px; border-radius: 0 0 8px 8px; background: #ffffff;">
          <p>Dear <strong>${studentName || 'Student'}</strong>,</p>
          <p>We have successfully received your inquiry regarding <strong>${courseInterest || 'higher education admissions'}</strong> on CollegeLauncher.</p>
          <div style="background: #ecfdf5; border-left: 4px solid #059669; padding: 14px; margin: 16px 0; border-radius: 4px;">
            <p style="margin: 0; color: #065f46; font-size: 14px;">
              Our expert admission counselor <strong>${counselorName || 'Team Counselor'}</strong> has been assigned to assist you. You will receive a callback within 24 hours.
            </p>
          </div>
          <p style="color: #64748b; font-size: 13px;">In the meantime, feel free to explore top colleges and compare admission cut-offs on our portal.</p>
          <p style="color: #64748b; font-size: 13px; margin-top: 20px;">— CollegeLauncher Admissions Team</p>
        </div>
      </div>
    `;
    return this.sendEmail(email, 'Thank You for Contacting CollegeLauncher!', html);
  }

  /**
   * [Point B] Send Notification to Counselor when new lead is assigned
   */
  async sendCounselorNewLeadAlert(email, counselorName, studentName, studentPhone, courseInterest) {
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 500px; margin: 0 auto; color: #1e293b; line-height: 1.6;">
        <div style="background: #4f46e5; padding: 18px; text-align: center; border-radius: 8px 8px 0 0;">
          <h3 style="color: #ffffff; margin: 0;">🔔 New Lead Auto-Assigned to You</h3>
        </div>
        <div style="border: 1px solid #e2e8f0; border-top: none; padding: 20px; border-radius: 0 0 8px 8px; background: #ffffff;">
          <p>Hi <strong>${counselorName}</strong>, a new student lead has been assigned to you via round-robin allocation:</p>
          <table style="width: 100%; border-collapse: collapse; margin: 12px 0;">
            <tr><td style="padding: 6px; border: 1px solid #e2e8f0; font-weight: bold; width: 120px;">Student Name</td><td style="padding: 6px; border: 1px solid #e2e8f0;">${studentName}</td></tr>
            <tr><td style="padding: 6px; border: 1px solid #e2e8f0; font-weight: bold;">Phone</td><td style="padding: 6px; border: 1px solid #e2e8f0; color: #4f46e5; font-weight: bold;">${studentPhone || 'N/A'}</td></tr>
            <tr><td style="padding: 6px; border: 1px solid #e2e8f0; font-weight: bold;">Course Interest</td><td style="padding: 6px; border: 1px solid #e2e8f0;">${courseInterest || 'N/A'}</td></tr>
          </table>
          <p style="color: #64748b; font-size: 13px;">Please log in to your counselor dashboard to initiate the initial consultation.</p>
        </div>
      </div>
    `;
    return this.sendEmail(email, `[New Lead Assigned] ${studentName} - CollegeLauncher`, html);
  }

  /**
   * [Point E] Follow-up confirmation sent to student after counselor consultation
   */
  async sendFollowUpConfirmation(email, studentName, counselorName, notes, nextDate) {
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 500px; margin: 0 auto; color: #1e293b; line-height: 1.6;">
        <div style="background: #2563eb; padding: 18px; text-align: center; border-radius: 8px 8px 0 0;">
          <h3 style="color: #ffffff; margin: 0;">Consultation Follow-Up Summary</h3>
        </div>
        <div style="border: 1px solid #e2e8f0; border-top: none; padding: 20px; border-radius: 0 0 8px 8px; background: #ffffff;">
          <p>Dear <strong>${studentName}</strong>,</p>
          <p>Thank you for speaking with our senior counselor <strong>${counselorName}</strong> today.</p>
          ${notes ? `<div style="background: #f1f5f9; padding: 12px; border-radius: 6px; margin: 12px 0;"><strong style="color: #334155;">Discussion Highlights:</strong><p style="margin: 4px 0 0 0; color: #475569;">${notes}</p></div>` : ''}
          ${nextDate ? `<p style="margin-top: 14px;"><strong>Next Scheduled Follow-up:</strong> <span style="color: #2563eb; font-weight: bold;">${new Date(nextDate).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</span></p>` : ''}
          <p style="color: #64748b; font-size: 13px; margin-top: 16px;">— CollegeLauncher Team</p>
        </div>
      </div>
    `;
    return this.sendEmail(email, 'Follow-up Notes from your CollegeLauncher Counselor', html);
  }

  /**
   * [Point E] Follow-up reminder on the date requested by student
   */
  async sendFollowUpReminder(email, studentName, counselorName, scheduledDate) {
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 500px; margin: 0 auto; color: #1e293b; line-height: 1.6;">
        <div style="background: #f59e0b; padding: 18px; text-align: center; border-radius: 8px 8px 0 0;">
          <h3 style="color: #ffffff; margin: 0;">⏰ Reminder: Counseling Follow-Up Today</h3>
        </div>
        <div style="border: 1px solid #e2e8f0; border-top: none; padding: 20px; border-radius: 0 0 8px 8px; background: #ffffff;">
          <p>Dear <strong>${studentName}</strong>,</p>
          <p>This is a quick reminder that your college counseling consultation with <strong>${counselorName || 'our admissions team'}</strong> is scheduled for today (${new Date(scheduledDate).toLocaleDateString('en-IN')}).</p>
          <p style="color: #64748b; font-size: 13px;">Please keep your academic details and preferences handy during the call.</p>
        </div>
      </div>
    `;
    return this.sendEmail(email, 'Reminder: Your College Counseling Consultation Today', html);
  }

  /**
   * [Point F] Admission deadline alert for interested colleges
   */
  async sendAdmissionDeadlineAlert(email, studentName, collegeName, courseName, deadlineDate) {
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 500px; margin: 0 auto; color: #1e293b; line-height: 1.6;">
        <div style="background: #dc2626; padding: 18px; text-align: center; border-radius: 8px 8px 0 0;">
          <h3 style="color: #ffffff; margin: 0;">⚠️ Admission Closing Soon: ${collegeName}</h3>
        </div>
        <div style="border: 1px solid #e2e8f0; border-top: none; padding: 20px; border-radius: 0 0 8px 8px; background: #ffffff;">
          <p>Dear <strong>${studentName}</strong>,</p>
          <p>The admission deadline for <strong>${courseName}</strong> at <strong>${collegeName}</strong> is approaching fast!</p>
          <div style="background: #fef2f2; border: 1px solid #fecaca; border-radius: 6px; padding: 12px; margin: 14px 0; text-align: center;">
            <p style="margin: 0; font-size: 15px; color: #b91c1c; font-weight: bold;">
              Last Date to Apply: ${new Date(deadlineDate).toLocaleDateString('en-IN', { dateStyle: 'long' })}
            </p>
          </div>
          <div style="text-align: center; margin-top: 18px;">
            <a href="https://collegelauncher.in/apply" style="background: #dc2626; color: #ffffff; padding: 10px 22px; border-radius: 6px; text-decoration: none; font-weight: bold; display: inline-block;">Apply Before Deadline →</a>
          </div>
        </div>
      </div>
    `;
    return this.sendEmail(email, `Admission Closing Soon: ${collegeName} (${courseName})`, html);
  }

  /**
   * [Point G] Deal Done / Admission Confirmed congratulations & thank you email
   */
  async sendDealWonCongratulations(email, studentName, collegeName, courseName) {
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 500px; margin: 0 auto; color: #1e293b; line-height: 1.6;">
        <div style="background: linear-gradient(135deg, #10b981, #059669); padding: 24px; text-align: center; border-radius: 8px 8px 0 0;">
          <h2 style="color: #ffffff; margin: 0; font-size: 22px;">🎉 Congratulations on Your Admission!</h2>
        </div>
        <div style="border: 1px solid #e2e8f0; border-top: none; padding: 24px; border-radius: 0 0 8px 8px; background: #ffffff;">
          <p style="font-size: 16px;">Dear <strong>${studentName}</strong>,</p>
          <p>We are delighted to confirm your admission for <strong>${courseName || 'your course'}</strong> at <strong>${collegeName || 'your selected college'}</strong>!</p>
          <div style="background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 8px; padding: 16px; margin: 16px 0;">
            <p style="margin: 0; color: #166534; font-weight: bold;">
              Thank you for trusting CollegeLauncher as your education partner. We wish you immense success in your academic and professional endeavors!
            </p>
          </div>
          <p style="color: #64748b; font-size: 13px;">Our counselor will remain available if you need any assistance with campus onboarding or documentation.</p>
          <p style="color: #64748b; font-size: 13px; margin-top: 20px;">— CollegeLauncher Team</p>
        </div>
      </div>
    `;
    return this.sendEmail(email, '🎉 Congratulations on Your College Admission! — CollegeLauncher', html);
  }
}

module.exports = new EmailService()
