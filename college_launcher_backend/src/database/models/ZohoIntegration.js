const mongoose = require('mongoose')
const { Schema } = mongoose

const zohoIntegrationSchema = new Schema({
  key: { type: String, required: true, unique: true, default: 'zoho_crm' },
  accessToken: { type: String, default: '' },
  refreshToken: { type: String, default: '' },
  expiresAt: { type: Date },
  apiDomain: { type: String, default: 'https://www.zohoapis.in' },
  accountsDomain: { type: String, default: 'https://accounts.zoho.in' },
  organizationId: { type: String, default: '' },
  isConnected: { type: Boolean, default: false },
  lastSyncedAt: { type: Date },
  syncErrorCount: { type: Number, default: 0 },
  lastError: { type: String, default: '' }
}, { timestamps: true })

const ZohoIntegration = mongoose.model('ZohoIntegration', zohoIntegrationSchema)
module.exports = ZohoIntegration
