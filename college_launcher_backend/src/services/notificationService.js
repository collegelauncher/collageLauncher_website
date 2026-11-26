const emailService = require('../shared-services/email.service');
// To add actual WhatsApp/SMS providers, require their respective sdks/axois calls here.
// e.g. const axios = require('axios');

class NotificationService {
  /**
   * Send a notification through the specified channel
   * @param {string} channel - 'whatsapp', 'sms', 'email'
   * @param {object} to - { phone: string, email: string }
   * @param {string} template - Name of the template to use
   * @param {object} payload - Dynamic data for the template
   */
  async send(channel, to, template, payload) {
    console.log(`[NotificationService] Sending ${channel} to ${to.phone || to.email} using template: ${template}`);
    
    try {
      switch (channel) {
        case 'whatsapp':
          return await this.sendWhatsApp(to.phone, template, payload);
        case 'sms':
          return await this.sendSMS(to.phone, template, payload);
        case 'email':
          return await this.sendEmail(to.email, template, payload);
        default:
          throw new Error(`Unsupported channel: ${channel}`);
      }
    } catch (err) {
      console.error(`[NotificationService] Failed to send ${channel}:`, err.message);
      throw err; // Re-throw so caller can log failure
    }
  }

  async sendWhatsApp(phone, template, payload) {
    if (!process.env.WHATSAPP_API_KEY) {
      console.warn('[NotificationService] WHATSAPP_API_KEY missing. Mocking WhatsApp send.');
      return { success: true, mocked: true };
    }
    // Integrate with Interakt/Wati/Gupshup here using process.env credentials
    // Example: await axios.post(process.env.WHATSAPP_API_URL, { to: phone, template: template, ...payload })
    return { success: true };
  }

  async sendSMS(phone, template, payload) {
    if (!process.env.SMS_API_KEY) {
      console.warn('[NotificationService] SMS_API_KEY missing. Mocking SMS send.');
      return { success: true, mocked: true };
    }
    // Integrate with MSG91/Twilio here
    return { success: true };
  }

  async sendEmail(emailAddress, template, payload) {
    // Utilize existing emailService abstraction
    // For now we mock the template selection if it's dynamic
    if (!emailAddress) throw new Error("Email required for email channel");
    
    // We can fallback to the general contact email if specific templates aren't built
    await emailService.sendLeadThankYouEmail({
      email: emailAddress,
      name: payload.name || 'Student',
      collegeName: payload.collegeName || 'CollegeLauncher',
      courseName: payload.courseName || 'your program'
    });
    return { success: true };
  }
}

module.exports = new NotificationService();
