const zohoService = require('../../services/zohoService')
const ZohoIntegration = require('../../database/models/ZohoIntegration')

/**
 * Step 5 & 6: Initiate Zoho OAuth Flow
 */
const getAuthUrl = async (req, res) => {
  try {
    const authUrl = zohoService.getAuthUrl()

    if (req.query.redirect === 'true') {
      return res.redirect(authUrl)
    }

    res.status(200).json({
      success: true,
      authUrl,
      message: 'Redirect the user to this authUrl to authorize CollegeLauncher with Zoho CRM.'
    })
  } catch (error) {
    console.error('Zoho Auth URL Error:', error)
    res.status(500).json({ success: false, message: error.message })
  }
}

/**
 * Step 6 & 7: OAuth Redirect Callback Endpoint
 */
const handleCallback = async (req, res) => {
  try {
    const { code, error } = req.query

    if (error) {
      return res.status(400).send(`
        <html>
          <body style="font-family: Arial, sans-serif; text-align: center; padding: 50px;">
            <h2 style="color: red;">Zoho Authorization Failed</h2>
            <p>Reason: ${error}</p>
            <a href="/api/zoho/authorize?redirect=true">Try Again</a>
          </body>
        </html>
      `)
    }

    if (!code) {
      return res.status(400).json({ success: false, message: 'Missing code parameter in callback.' })
    }

    const integration = await zohoService.exchangeCodeForTokens(code)

    // Render clean response page for browser authorization flow
    res.status(200).send(`
      <html>
        <head><title>Zoho CRM Connected</title></head>
        <body style="font-family: Arial, sans-serif; text-align: center; padding: 50px; background-color: #f4f6f9;">
          <div style="background: white; border-radius: 12px; padding: 30px; max-width: 500px; margin: 0 auto; box-shadow: 0 4px 20px rgba(0,0,0,0.08);">
            <h2 style="color: #10b981; margin-bottom: 10px;">✅ Zoho CRM Connected Successfully!</h2>
            <p style="color: #4b5563;">CollegeLauncher is now authenticated with Zoho CRM Leads Module.</p>
            <p style="font-size: 12px; color: #6b7280;">Tokens are safely stored in your MongoDB backend database.</p>
            <button onclick="window.close()" style="background: #1a2340; color: white; border: none; padding: 10px 20px; border-radius: 6px; cursor: pointer; margin-top: 15px;">Close Window</button>
          </div>
        </body>
      </html>
    `)
  } catch (error) {
    console.error('Zoho Callback Exchange Error:', error)
    res.status(500).send(`
      <html>
        <body style="font-family: Arial, sans-serif; text-align: center; padding: 50px;">
          <h2 style="color: red;">Zoho Authorization Error</h2>
          <p>${error.message}</p>
        </body>
      </html>
    `)
  }
}

/**
 * Check Integration Status
 */
const getStatus = async (req, res) => {
  try {
    const integration = await ZohoIntegration.findOne({ key: 'zoho_crm' })

    if (!integration || !integration.isConnected) {
      return res.status(200).json({
        success: true,
        data: {
          isConnected: false,
          message: 'Zoho CRM is not connected yet.'
        }
      })
    }

    res.status(200).json({
      success: true,
      data: {
        isConnected: integration.isConnected,
        apiDomain: integration.apiDomain,
        expiresAt: integration.expiresAt,
        lastSyncedAt: integration.lastSyncedAt,
        syncErrorCount: integration.syncErrorCount || 0,
        lastError: integration.lastError || ''
      }
    })
  } catch (error) {
    console.error('Zoho Status Error:', error)
    res.status(500).json({ success: false, message: error.message })
  }
}

/**
 * Manual Test Lead Sync
 */
const testLeadSync = async (req, res) => {
  try {
    const testLead = {
      name: req.body.name || 'Test Student',
      email: req.body.email || 'test.student@example.com',
      phone: req.body.phone || '9876543210',
      source: 'Admin Test',
      courseInterest: 'B.Tech CS',
      collegeName: 'Demo Institute'
    }

    const result = await zohoService.syncLeadToZoho(testLead)

    if (!result) {
      return res.status(400).json({
        success: false,
        message: 'Zoho Lead sync failed or Zoho is not connected. Check logs/status.'
      })
    }

    res.status(200).json({
      success: true,
      message: 'Test lead pushed to Zoho CRM successfully!',
      zohoResponse: result
    })
  } catch (error) {
    console.error('Zoho Test Lead Sync Error:', error)
    res.status(500).json({ success: false, message: error.message })
  }
}

module.exports = {
  getAuthUrl,
  handleCallback,
  getStatus,
  testLeadSync
}
