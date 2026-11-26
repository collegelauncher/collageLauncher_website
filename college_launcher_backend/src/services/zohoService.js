const axios = require('axios')
const ZohoIntegration = require('../database/models/ZohoIntegration')
const env = require('../config/env')

/**
 * Service to handle Zoho CRM OAuth 2.0 and Leads API integration
 */
class ZohoService {
  constructor() {
    this.clientId = env.ZOHO_CLIENT_ID
    this.clientSecret = env.ZOHO_CLIENT_SECRET
    this.redirectUri = env.ZOHO_REDIRECT_URI
    this.dataCenter = (env.ZOHO_DATA_CENTER || 'in').toLowerCase()
  }

  getAccountsDomain() {
    return env.ZOHO_ACCOUNTS_URL || 'https://accounts.zoho.in'
  }

  getApiDomain() {
    return env.ZOHO_API_DOMAIN || 'https://www.zohoapis.in'
  }

  getRedirectUri() {
    return this.redirectUri || env.ZOHO_REDIRECT_URI || 'https://api.collegelauncher.in/api/zoho/callback'
  }

  /**
   * Step 5 & 6: Generate Authorization URL for Admin Consent
   */
  getAuthUrl() {
    const accountsDomain = this.getAccountsDomain()
    const redirectUri = this.getRedirectUri()
    const scopes = [
      'ZohoCRM.modules.leads.ALL',
      'ZohoCRM.settings.fields.READ'
    ].join(',')

    const params = new URLSearchParams({
      scope: scopes,
      client_id: this.clientId,
      response_type: 'code',
      access_type: 'offline',
      redirect_uri: redirectUri,
      prompt: 'consent'
    })

    return `${accountsDomain}/oauth/v2/auth?${params.toString()}`
  }

  /**
   * Step 6 & 7: Exchange Authorization Code for Access Token + Refresh Token
   */
  async exchangeCodeForTokens(code) {
    const accountsDomain = this.getAccountsDomain()
    const tokenUrl = `${accountsDomain}/oauth/v2/token`
    const redirectUri = this.getRedirectUri()

    const params = new URLSearchParams({
      grant_type: 'authorization_code',
      client_id: this.clientId,
      client_secret: this.clientSecret,
      redirect_uri: redirectUri,
      code
    })

    const response = await axios.post(tokenUrl, params.toString(), {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
    })

    if (response.data.error) {
      throw new Error(`Zoho OAuth Error: ${response.data.error}`)
    }

    const { access_token, refresh_token, expires_in, api_domain } = response.data
    const expiresAt = new Date(Date.now() + (expires_in - 300) * 1000) // Buffer 5 mins

    let integration = await ZohoIntegration.findOne({ key: 'zoho_crm' })
    if (!integration) {
      integration = new ZohoIntegration({ key: 'zoho_crm' })
    }

    integration.accessToken = access_token
    if (refresh_token) {
      integration.refreshToken = refresh_token
    }
    integration.expiresAt = expiresAt
    integration.apiDomain = api_domain || this.getApiDomain()
    integration.accountsDomain = accountsDomain
    integration.isConnected = true
    integration.lastError = ''
    await integration.save()

    return integration
  }

  /**
   * Step 7: Auto-refresh access token using stored refresh token
   */
  async refreshAccessToken(integration) {
    if (!integration.refreshToken) {
      throw new Error('No Zoho Refresh Token found. Please re-authorize via OAuth.')
    }

    const accountsDomain = integration.accountsDomain || this.getAccountsDomain()
    const tokenUrl = `${accountsDomain}/oauth/v2/token`

    const params = new URLSearchParams({
      grant_type: 'refresh_token',
      client_id: this.clientId,
      client_secret: this.clientSecret,
      refresh_token: integration.refreshToken
    })

    const response = await axios.post(tokenUrl, params.toString(), {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
    })

    if (response.data.error) {
      integration.isConnected = false
      integration.lastError = `Token Refresh Failed: ${response.data.error}`
      await integration.save()
      throw new Error(`Zoho Token Refresh Error: ${response.data.error}`)
    }

    const { access_token, expires_in, api_domain } = response.data
    integration.accessToken = access_token
    integration.expiresAt = new Date(Date.now() + (expires_in - 300) * 1000)
    if (api_domain) integration.apiDomain = api_domain
    integration.isConnected = true
    integration.lastError = ''
    await integration.save()

    return integration.accessToken
  }

  /**
   * Get valid access token (auto-refreshes if expired)
   */
  async getValidAccessToken() {
    const integration = await ZohoIntegration.findOne({ key: 'zoho_crm' })

    if (!integration || !integration.isConnected || !integration.refreshToken) {
      return null
    }

    // Check if token is expired or expires within 5 minutes
    if (!integration.accessToken || !integration.expiresAt || new Date() >= new Date(integration.expiresAt)) {
      return await this.refreshAccessToken(integration)
    }

    return integration.accessToken
  }

  /**
   * Step 8 & 9: Create or Update Lead in Zoho CRM
   */
  async syncLeadToZoho(leadData) {
    try {
      const integration = await ZohoIntegration.findOne({ key: 'zoho_crm' })
      if (!integration || !integration.isConnected) {
        // Silently skip if Zoho CRM is not connected yet
        return null
      }

      const accessToken = await this.getValidAccessToken()
      if (!accessToken) {
        return null
      }

      const apiDomain = integration.apiDomain || this.getApiDomain()
      const endpoint = `${apiDomain}/crm/v3/Leads`

      // Format name: split into First_Name and Last_Name
      const nameParts = (leadData.name || 'Website Visitor').trim().split(/\s+/)
      const firstName = nameParts.length > 1 ? nameParts.slice(0, -1).join(' ') : 'Student'
      const lastName = nameParts.length > 1 ? nameParts[nameParts.length - 1] : nameParts[0]

      const descriptionParts = [
        leadData.courseName || leadData.courseInterest ? `Course Interest: ${leadData.courseName || leadData.courseInterest}` : '',
        leadData.collegeName || (leadData.collegeInterest && leadData.collegeInterest[0]) ? `College Interest: ${leadNameOrArray(leadData)}` : '',
        leadData.location ? `Location: ${leadData.location}` : '',
        leadData.budget ? `Budget: ${leadData.budget}` : '',
        leadData.message ? `Message: ${leadData.message}` : ''
      ].filter(Boolean)

      const payload = {
        data: [
          {
            First_Name: firstName,
            Last_Name: lastName,
            Email: leadData.email || '',
            Phone: leadData.phone || '',
            Mobile: leadData.phone || '',
            Lead_Source: leadData.source ? `CollegeLauncher - ${leadData.source}` : 'CollegeLauncher',
            Description: descriptionParts.join(' | ')
          }
        ],
        trigger: ['approval', 'workflow', 'blueprint']
      }

      const response = await axios.post(endpoint, payload, {
        headers: {
          Authorization: `Zoho-oauthtoken ${accessToken}`,
          'Content-Type': 'application/json'
        },
        timeout: 10000
      })

      integration.lastSyncedAt = new Date()
      integration.lastError = ''
      await integration.save()

      return response.data
    } catch (err) {
      console.error('[Zoho CRM Sync Warning]:', err.response?.data || err.message)
      
      // Update integration error status asynchronously without throwing error to user
      try {
        const integration = await ZohoIntegration.findOne({ key: 'zoho_crm' })
        if (integration) {
          integration.syncErrorCount = (integration.syncErrorCount || 0) + 1
          integration.lastError = err.response?.data?.message || err.message
          await integration.save()
        }
      } catch (saveErr) {
        // ignore secondary save error
      }
      return null
    }
  }
}

function leadNameOrArray(leadData) {
  if (leadData.collegeName) return leadData.collegeName
  if (Array.isArray(leadData.collegeInterest) && leadData.collegeInterest.length > 0) {
    return leadData.collegeInterest.join(', ')
  }
  return ''
}

module.exports = new ZohoService()
