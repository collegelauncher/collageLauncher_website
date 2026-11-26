const express = require('express')
const router = express.Router()
const c = require('./superAdmin.controller')
const { verifyToken } = require('../../middleware/auth.middleware')
const { authorize } = require('../../middleware/rbac.middleware')
const { uploadFields } = require('../../middleware/upload.middleware')

const isAdmin = [verifyToken, authorize('super_admin', 'admin')]

// ── USERS ──────────────────────────────────
router.get('/users',                      ...isAdmin, c.getAllUsers)
router.get('/users/stats',                ...isAdmin, c.getUserStats)
router.get('/users/export',               ...isAdmin, c.exportUsers)
router.get('/users/:id',                  ...isAdmin, c.getUserById)
router.post('/users',                     ...isAdmin, c.createUser)
router.put('/users/:id',                  ...isAdmin, c.updateUser)
router.delete('/users/:id',               ...isAdmin, c.deleteUser)
router.patch('/users/:id/status',         ...isAdmin, c.updateUserStatus)
router.post('/users/:id/reset-password',  ...isAdmin, c.resetUserPassword)
router.post('/users/:id/force-logout',    ...isAdmin, c.forceLogoutUser)
router.get('/users/:id/activity',         ...isAdmin, c.getUserActivity)

// ── ROLES & PERMISSIONS ────────────────────
router.get('/roles',                      ...isAdmin, c.getAllRoles)
router.post('/roles',                     ...isAdmin, c.createRole)
router.get('/roles/:value',               ...isAdmin, c.getRoleByValue)
router.put('/roles/:value',               ...isAdmin, c.updateRole)
router.delete('/roles/:value',            ...isAdmin, c.deleteRole)
router.get('/permissions',                ...isAdmin, c.getPermissionsList)
router.put('/roles/:value/permissions',   ...isAdmin, c.assignPermissionsToRole)

// ── COLLEGES ───────────────────────────────
router.get('/colleges',                         ...isAdmin, c.getAllColleges)
router.get('/colleges/stats',                   ...isAdmin, c.getCollegeStats)
router.get('/colleges/export',                  ...isAdmin, c.exportColleges)
// Alias: frontend college.service calls /colleges/profile
router.get('/colleges/profile',                 ...isAdmin, c.getCollegeStats)
router.get('/colleges/:id',                     ...isAdmin, c.getCollegeById)
router.post('/colleges',                        ...uploadFields([{ name: 'logo', folder: 'logos', maxCount: 1 }, { name: 'banner', folder: 'banners', maxCount: 1 }, { name: 'brochure', folder: 'brochures', maxCount: 1 }, { name: 'gallery', folder: 'gallery', maxCount: 10 }]), ...isAdmin, c.createCollege)
router.put('/colleges/:id',                     ...uploadFields([{ name: 'logo', folder: 'logos', maxCount: 1 }, { name: 'banner', folder: 'banners', maxCount: 1 }, { name: 'brochure', folder: 'brochures', maxCount: 1 }, { name: 'gallery', folder: 'gallery', maxCount: 10 }]), ...isAdmin, c.updateCollege)
router.delete('/colleges/:id',                  ...isAdmin, c.deleteCollege)
router.patch('/colleges/:id/status',            ...isAdmin, c.updateCollegeStatus)
// Alias: frontend calls /verify, both routes point to same controller
router.patch('/colleges/:id/verify',            ...isAdmin, c.updateCollegeStatus)
router.post('/colleges/:id/gallery',            ...uploadFields([{ name: 'gallery', folder: 'gallery', maxCount: 10 }]), ...isAdmin, c.addCollegeGalleryImages)
router.get('/colleges/:id/courses',             ...isAdmin, c.getCollegeCourses)
router.post('/colleges/:id/courses',            ...isAdmin, c.addCourseToCollege)
router.put('/colleges/:id/courses/:index',      ...isAdmin, c.updateCollegeCourse)
router.delete('/colleges/:id/courses/:index',   ...isAdmin, c.deleteCollegeCourse)
router.get('/college-approvals',                ...isAdmin, c.getCollegeApprovalRequests)
router.patch('/college-approvals/:id/approve',  ...isAdmin, c.approveCollegeRequest)
router.patch('/college-approvals/:id/reject',   ...isAdmin, c.rejectCollegeRequest)

// ── STUDENTS ─────────────────────────────────
router.get('/students',                           ...isAdmin, c.getAllStudents)
router.get('/students/stats',                     ...isAdmin, c.getStudentStats)
router.get('/students/export',                    ...isAdmin, c.exportStudents)
router.get('/students/:id',                       ...isAdmin, c.getStudentById)
router.post('/students',                          ...isAdmin, c.createStudent)
router.put('/students/:id',                       ...isAdmin, c.updateStudent)
router.delete('/students/:id',                    ...isAdmin, c.deleteStudent)
router.patch('/students/:id/status',              ...isAdmin, c.updateStudentStatus)
router.patch('/students/:id/assign-counselor',    ...isAdmin, c.assignCounselorToStudent)

// ── APPLICATIONS ──────────────────────────────
router.get('/applications',                          ...isAdmin, c.getAllApplications)
router.get('/applications/stats',                    ...isAdmin, c.getApplicationStats)
router.get('/applications/export',                   ...isAdmin, c.exportApplications)
router.get('/applications/:id',                      ...isAdmin, c.getApplicationById)
router.patch('/applications/:id/status',          ...isAdmin, c.updateApplicationStatus)
router.patch('/applications/:id/assign-counselor',...isAdmin, c.assignCounselorToApplication)
router.delete('/applications/:id',                ...isAdmin, c.deleteApplication)

// ── LEADS ──────────────────────────────────
router.get('/leads',                        ...isAdmin, c.getAllLeads)
router.get('/leads/stats',                  ...isAdmin, c.getLeadsStats)
router.get('/leads/export',                 ...isAdmin, c.exportLeads)
router.get('/leads/:id',                    ...isAdmin, c.getLeadById)
router.post('/leads',                       ...isAdmin, c.createLead)
router.put('/leads/:id',                    ...isAdmin, c.updateLead)
router.patch('/leads/:id/status',           ...isAdmin, c.updateLeadStatus)
router.patch('/leads/:id/assign',           ...isAdmin, c.assignLead)
router.delete('/leads/:id',                 ...isAdmin, c.deleteLead)

// ── COUNSELORS ───────────────────────────────
router.get('/counselors',                         ...isAdmin, c.getAllCounselors)
router.get('/counselors/stats',                   ...isAdmin, c.getCounselorStats)
router.get('/counselors/export',                  ...isAdmin, c.exportCounselors)
router.get('/counselors/:id',                     ...isAdmin, c.getCounselorById)
router.post('/counselors',                        ...isAdmin, c.createCounselor)
router.put('/counselors/:id',                     ...isAdmin, c.updateCounselor)
router.delete('/counselors/:id',                  ...isAdmin, c.deleteCounselor)
router.patch('/counselors/:id/status',            ...isAdmin, c.updateCounselorStatus)
router.get('/counselors/:id/students',            ...isAdmin, c.getCounselorStudents)
router.get('/counselors/:id/performance',         ...isAdmin, c.getCounselorPerformance)
router.post('/counselors/:id/assign-students',    ...isAdmin, c.assignStudentsToCounselor)
router.post('/counselors/:id/assign-leads',       ...isAdmin, c.assignLeadsToCounselor)

// ── AGENTS ───────────────────────────────────
router.get('/agents',                         ...isAdmin, c.getAllAgents)
router.get('/agents/stats',                     ...isAdmin, c.getAgentStats)
router.get('/agents/export',                    ...isAdmin, c.exportAgents)
router.get('/agents/:id',                       ...isAdmin, c.getAgentById)
router.post('/agents',                          ...isAdmin, c.createAgent)
router.put('/agents/:id',                       ...isAdmin, c.updateAgent)
router.delete('/agents/:id',                    ...isAdmin, c.deleteAgent)
router.patch('/agents/:id/status',              ...isAdmin, c.updateAgentStatus)
router.patch('/agents/:id/verify',              ...isAdmin, c.approveRejectAgent)
router.get('/agents/:id/students',              ...isAdmin, c.getAgentStudents)
router.get('/agents/:id/earnings',              ...isAdmin, c.getAgentEarnings)
router.get('/agents/:id/payouts',               ...isAdmin, c.getAgentPayouts)
router.get('/agents/:id/referral-stats',        ...isAdmin, c.getAgentReferralStats)
router.post('/agents/:id/referral-link',        ...isAdmin, c.generateReferralLink)
router.get('/agents/:id/commissions',           ...isAdmin, c.getAgentCommissions)

// ── FINANCE: PAYMENTS ──────────────────────────
router.get('/payments',                         ...isAdmin, c.getAllPayments)
router.get('/payments/stats',                   ...isAdmin, c.getPaymentStats)
router.get('/payments/export',                  ...isAdmin, c.exportPayments)
router.get('/payments/:id',                     ...isAdmin, c.getPaymentById)
router.patch('/payments/:id/status',            ...isAdmin, c.updatePaymentStatus)
router.post('/payments/refund',                 ...isAdmin, c.handleRefund)

// ── FINANCE: INVOICES ──────────────────────────
router.get('/invoices',                           ...isAdmin, c.getInvoices)
router.get('/invoices/stats',                     ...isAdmin, c.getInvoiceStats)
router.get('/invoices/export',                    ...isAdmin, c.exportInvoices)
router.post('/invoices',                          ...isAdmin, c.createInvoice)
router.get('/invoices/:id',                       ...isAdmin, c.getInvoiceById)
router.get('/invoices/:id/download',              ...isAdmin, c.downloadInvoice)
router.patch('/invoices/:id/status',              ...isAdmin, c.updateInvoiceStatus)

// ── FINANCE: REFUNDS ───────────────────────────
router.get('/refunds',                            ...isAdmin, c.getAllRefunds)
router.get('/refunds/stats',                      ...isAdmin, c.getRefundStats)
router.get('/refunds/:id',                        ...isAdmin, c.getRefundById)
router.patch('/refunds/:id/status',               ...isAdmin, c.updateRefundStatus)

// ── FINANCE: GST REPORTS ───────────────────────
router.get('/gst-reports',                        ...isAdmin, c.getGSTReports)
router.get('/gst-reports/export',                 ...isAdmin, c.exportGSTReports)

// ── FINANCE: COMMISSIONS ───────────────────────
router.get('/commissions',                         ...isAdmin, c.getAllCommissions)
router.get('/commissions/stats',                   ...isAdmin, c.getCommissionStats)
router.get('/commissions/:id',                     ...isAdmin, c.getCommissionById)
router.patch('/commissions/:id/approve',           ...isAdmin, c.approveCommission)
router.patch('/commissions/:id/reject',            ...isAdmin, c.rejectCommission)
router.patch('/commissions/:id/pay',               ...isAdmin, c.payCommission)
router.get('/commission-rules',                    ...isAdmin, c.getAllCommissionRules)
router.get('/commission-rules/:id',               ...isAdmin, c.getCommissionRuleById)
router.post('/commission-rules',                  ...isAdmin, c.createCommissionRule)
router.put('/commission-rules/:id',               ...isAdmin, c.updateCommissionRule)
router.delete('/commission-rules/:id',            ...isAdmin, c.deleteCommissionRule)

// ── FINANCE: PAYOUTS ───────────────────────────
router.get('/payouts',                            ...isAdmin, c.getPayoutRequests)
router.get('/payouts/stats',                      ...isAdmin, c.getPayoutStats)
router.get('/payouts/:id',                        ...isAdmin, c.getPayoutRequestById)
router.patch('/payouts/:id/approve',                ...isAdmin, c.approvePayoutRequest)
router.patch('/payouts/:id/reject',                ...isAdmin, c.rejectPayoutRequest)
router.patch('/payouts/:id/process',               ...isAdmin, c.processWithdrawalPayout)

// ── FINANCE: TRANSACTIONS ───────────────────────
// NOTE: /export must come BEFORE /:id to avoid route conflict
router.get('/transactions/export',                ...isAdmin, c.exportTransactions)
router.get('/transactions',                       ...isAdmin, c.getAllTransactions)
router.get('/transactions/:id',                   ...isAdmin, c.getTransactionById)

// ── COMMUNICATIONS ───────────────────────────
router.get('/communications/threads',             ...isAdmin, c.getCommunicationThreads)
router.get('/communications/:leadId',               ...isAdmin, c.getCommunicationLogs)
router.post('/communications/:leadId/send',            ...isAdmin, c.sendManualCommunication)

// ── FINANCE: REVENUE ───────────────────────────
router.get('/revenue',                            ...isAdmin, c.trackRevenue)

// ── REPORTS: OVERVIEW ■■■
router.get('/reports/overview',                     ...isAdmin, c.getReportsOverview)
router.get('/reports/overview/export',              ...isAdmin, c.exportOverviewReport)

// ── REPORTS: STUDENTS ■■■
router.get('/reports/students',                     ...isAdmin, c.getReportsStudents)
router.post('/reports/students/generate',           ...isAdmin, c.generateStudentReport)
router.get('/reports/students/export',              ...isAdmin, c.exportStudentReports)

// ── REPORTS: REVENUE ■■■
router.get('/reports/revenue',                      ...isAdmin, c.getReportsRevenue)
router.post('/reports/revenue/generate',            ...isAdmin, c.generateRevenueReport)
router.get('/reports/revenue/export',               ...isAdmin, c.exportRevenueReports)

// ── REPORTS: AGENTS ■■■
router.get('/reports/agents',                       ...isAdmin, c.getReportsAgents)
router.post('/reports/agents/generate',             ...isAdmin, c.generateAgentReport)
router.get('/reports/agents/export',                ...isAdmin, c.exportAgentReports)

// ── REPORTS: COUNSELORS ■■■
router.get('/reports/counselors',                   ...isAdmin, c.getCounselorPerformanceReports)
router.get('/reports/counselors/export',            ...isAdmin, c.exportCounselorReports)

// ── REPORTS: ADS ■■■
router.get('/reports/ads-performance',               ...isAdmin, c.getAdsPerformance)
router.get('/reports/ads-performance/export',       ...isAdmin, c.exportAdsPerformance)

// ── AI & PREDICTIVE ■■■
router.get('/ai/recommendation-settings',           ...isAdmin, c.getRecommendationSettings)
router.put('/ai/recommendation-settings',           ...isAdmin, c.updateRecommendationSettings)
router.get('/ai/recommendations',                   ...isAdmin, c.getRecommendations)
router.get('/ai/predictive',                        ...isAdmin, c.getPredictiveAnalytics)
router.get('/ai/trends',                            ...isAdmin, c.getTrendAnalysis)
router.get('/ai/insights',                          ...isAdmin, c.getAIInsights)

// ── SETTINGS ■■■
router.get('/settings/general',                       ...isAdmin, c.getGeneralSettings)
router.put('/settings/general',
  ...uploadFields([
    { name: 'logo', folder: 'logos', maxCount: 1 },
    { name: 'favicon', folder: 'favicons', maxCount: 1 },
    { name: 'heroTopAdImg', folder: 'banners', maxCount: 1 },
    { name: 'homeHorizontalAdImg', folder: 'banners', maxCount: 1 },
    { name: 'homeHorizontalAdImg2', folder: 'banners', maxCount: 1 },
    { name: 'homeSidebarAdImg', folder: 'banners', maxCount: 1 },
    { name: 'collegeHorizontalAdImg', folder: 'banners', maxCount: 1 },
    { name: 'collegeSidebarAdImg', folder: 'banners', maxCount: 1 }
  ]),
  ...isAdmin, c.updateGeneralSettings)
router.get('/settings/payment-gateway',             ...isAdmin, c.getPaymentGatewaySettings)
router.put('/settings/payment-gateway',             ...isAdmin, c.updatePaymentGatewaySettings)
router.post('/settings/payment-gateway/test',       ...isAdmin, c.testPaymentGateway)
router.get('/settings/commission',                  ...isAdmin, c.getCommissionSettings)
router.put('/settings/commission',                  ...isAdmin, c.updateCommissionSettings)
router.get('/settings/platform',                    ...isAdmin, c.getPlatformSettings)
router.put('/settings/platform',                    ...isAdmin, c.updatePlatformSettings)
// Frontend calls /settings/platform/features — alias for feature-flags
router.get('/settings/platform/features',           ...isAdmin, c.getFeatureFlags)
router.put('/settings/platform/features',           ...isAdmin, c.updateFeatureFlags)
router.get('/settings/feature-flags',               ...isAdmin, c.getFeatureFlags)
router.put('/settings/feature-flags',               ...isAdmin, c.updateFeatureFlags)
router.get('/settings/seo',                         ...isAdmin, c.getSeoSettings)
router.put('/settings/seo',                         ...isAdmin, c.updateSeoSettings)
router.get('/settings/college-filters',             ...isAdmin, c.getCollegeFiltersAdmin)
router.put('/settings/college-filters',             ...isAdmin, c.updateCollegeFilters)

// ── CMS: REVIEWS ■■■
router.get('/cms/reviews',                          ...isAdmin, c.getAllReviewsAdmin)
router.patch('/cms/reviews/:id/status',             ...isAdmin, c.updateReviewStatus)
router.delete('/cms/reviews/:id',                   ...isAdmin, c.deleteReviewAdmin)

// ── CMS: BLOGS ■■■
router.get('/cms/blogs/export',                     ...isAdmin, c.exportBlogs)
router.post('/cms/blogs/import',                    ...isAdmin, c.importBlogs)
router.get('/cms/blogs',                            ...isAdmin, c.getAllBlogs)
router.post('/cms/blogs',                           ...uploadFields([{ name: 'featuredImage', folder: 'blogs', maxCount: 1 }]), ...isAdmin, c.createBlog)
router.get('/cms/blogs/:id',                        ...isAdmin, c.getBlogById)
router.put('/cms/blogs/:id',                        ...uploadFields([{ name: 'featuredImage', folder: 'blogs', maxCount: 1 }]), ...isAdmin, c.updateBlog)
router.delete('/cms/blogs/:id',                     ...isAdmin, c.deleteBlog)
router.patch('/cms/blogs/:id/publish',              ...isAdmin, c.publishBlog)

// ── CMS: EXAMS ■■■
router.get('/cms/exams',                            ...isAdmin, c.getAllExamsAdmin)
router.post('/cms/exams',                           ...isAdmin, c.createExamAdmin)
router.get('/cms/exams/:id',                        ...isAdmin, c.getExamByIdAdmin)
router.put('/cms/exams/:id',                        ...isAdmin, c.updateExamAdmin)
router.delete('/cms/exams/:id',                     ...isAdmin, c.deleteExamAdmin)

// ── CMS: PAGES ■■■
router.get('/cms/pages/export',                     ...isAdmin, c.exportPages)
router.get('/cms/pages',                            ...isAdmin, c.getAllPages)
router.post('/cms/pages',                           ...isAdmin, c.createPage)
router.get('/cms/pages/:id',                        ...isAdmin, c.getPageById)
router.put('/cms/pages/:id',                        ...isAdmin, c.updatePage)
router.delete('/cms/pages/:id',                     ...isAdmin, c.deletePage)

// ── CMS: CAMPAIGNS ■■■
// NOTE: /export must come BEFORE /:id to avoid route conflict
router.get('/cms/campaigns/export',                 ...isAdmin, c.exportCampaigns)
router.get('/cms/campaigns',                        ...isAdmin, c.getAllCampaigns)
router.post('/cms/campaigns',                       ...isAdmin, c.createCampaign)
router.get('/cms/campaigns/:id',                    ...isAdmin, c.getCampaignById)
router.put('/cms/campaigns/:id',                    ...isAdmin, c.updateCampaign)
router.delete('/cms/campaigns/:id',                 ...isAdmin, c.deleteCampaign)
router.patch('/cms/campaigns/:id/status',           ...isAdmin, c.changeCampaignStatus)

// ── SUPPORT: TICKETS ■■■
// NOTE: /export must come BEFORE /:id to avoid route conflict
router.get('/support/tickets/export',               ...isAdmin, c.exportTickets)
router.get('/support/tickets',                      ...isAdmin, c.getAllTickets)
router.post('/support/tickets',                     ...isAdmin, c.createTicket)
router.get('/support/tickets/:id',                  ...isAdmin, c.getTicketById)
router.patch('/support/tickets/:id/status',         ...isAdmin, c.updateTicketStatus)
router.patch('/support/tickets/:id/assign',         ...isAdmin, c.assignTicket)
router.post('/support/tickets/:id/reply',           ...isAdmin, c.replyToTicket)

// ── SUPPORT: QUERIES ■■■
// NOTE: /export must come BEFORE /:id to avoid route conflict
router.get('/support/queries/export',               ...isAdmin, c.exportQueries)
router.get('/support/queries',                      ...isAdmin, c.getAllQueries)
router.get('/support/queries/:id',                  ...isAdmin, c.getQueryById)
router.patch('/support/queries/:id/status',         ...isAdmin, c.updateQueryStatus)
router.patch('/support/queries/:id/assign',         ...isAdmin, c.assignQuery)
router.post('/support/queries/:id/reply',           ...isAdmin, c.replyToQuery)
router.delete('/support/queries/:id',               ...isAdmin, c.deleteQuery)

// ── KYC VERIFICATION ■■■
// NOTE: /export must come BEFORE /:id to avoid route conflict
router.get('/verification/kyc/export',                ...isAdmin, c.exportKYC)
router.get('/verification/kyc',                       ...isAdmin, c.getAllKYC)
router.get('/verification/kyc/:id',                   ...isAdmin, c.getKYCById)
router.patch('/verification/kyc/:id/status',          ...isAdmin, c.updateKYCStatus)

// ── DOCUMENT VERIFICATION ■■■
// NOTE: /export must come BEFORE /:id to avoid route conflict
router.get('/verification/documents/export',          ...isAdmin, c.exportDocuments)
router.get('/verification/documents',               ...isAdmin, c.getAllDocuments)
router.get('/verification/documents/:id',             ...isAdmin, c.getDocumentById)
router.patch('/verification/documents/:id/status',    ...isAdmin, c.updateDocumentStatus)

// ── FRAUD DETECTION ■■■
// NOTE: /export and /detect must come BEFORE /:id to avoid route conflict
router.get('/verification/fraud/export',            ...isAdmin, c.exportFraudReports)
router.get('/verification/fraud',                   ...isAdmin, c.getAllFraudReports)
router.post('/verification/fraud/detect',           ...isAdmin, c.runFraudDetection)
router.get('/verification/fraud/:id',               ...isAdmin, c.getFraudReportById)
router.patch('/verification/fraud/:id/action',      ...isAdmin, c.handleFraudAction)

// ── NOTIFICATIONS ■■■
// NOTE: All specific routes (unread-count, mark-all-read, export, bulk-send, schedule)
// MUST come BEFORE /:id routes to avoid Express treating them as IDs
router.get('/notifications/unread-count',              ...isAdmin, c.getUnreadCount)
router.post('/notifications/mark-all-read',         ...isAdmin, c.markAllNotificationsRead)
router.get('/notifications/export',                 ...isAdmin, c.exportNotifications)
router.post('/notifications/bulk-send',             ...isAdmin, c.sendBulkNotifications)
router.post('/notifications/schedule',              ...isAdmin, c.scheduleNotification)
router.get('/notifications/settings',               ...isAdmin, c.getNotificationSettings)
router.put('/notifications/settings',               ...isAdmin, c.updateNotificationSettings)
router.get('/notifications',                           ...isAdmin, c.getNotifications)
router.post('/notifications',                          ...isAdmin, c.createNotification)
router.patch('/notifications/:id/read',             ...isAdmin, c.markNotificationRead)
router.delete('/notifications/:id',                 ...isAdmin, c.deleteNotification)

// ── ACTIVITY LOGS ■■■
router.get('/activity-logs',                         ...isAdmin, c.getActivityLogs)
router.get('/activity-logs/export',                  ...isAdmin, c.exportActivityLogs)

// ── DASHBOARD ■■■
router.get('/dashboard/stats',                       ...isAdmin, c.getDashboardStats)
router.get('/dashboard/charts',                      ...isAdmin, c.getDashboardCharts)
router.get('/dashboard/summary',                     ...isAdmin, c.getDashboardSummary)
router.get('/dashboard/health',                      ...isAdmin, c.getSystemHealth)

// --- CRM API Endpoints ---
const visitorTrackingService = require('../../services/visitorTrackingService');
const AutomationRule = require('../../database/models/AutomationRule');

// 1. Get Lead Activity Timeline
router.get('/leads/:id/timeline', ...isAdmin, async (req, res) => {
  try {
    const events = await visitorTrackingService.getVisitorTimeline(req.params.id);
    res.json({ success: true, data: events, message: 'Timeline fetched.' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// 2. Get Automation Rules
router.get('/automations', ...isAdmin, async (req, res) => {
  try {
    const rules = await AutomationRule.find({ isDeleted: false });
    res.json({ success: true, data: rules, message: 'Automation rules fetched.' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// 3. Create Automation Rule
router.post('/automations', ...isAdmin, async (req, res) => {
  try {
    const rule = await AutomationRule.create(req.body);
    res.status(201).json({ success: true, data: rule, message: 'Rule created.' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// 4. Admission Calendar Routes
router.use('/calendar', require('./calendar.routes'));

module.exports = router


// ── FILTER CONFIG / LOCATIONS (COUNTRY & STATE MANAGEMENT) ──────
router.get('/filter-config',               ...isAdmin, c.getFilterConfig)
router.put('/filter-config',               ...isAdmin, c.updateFilterConfig)
router.post('/locations/country',          ...isAdmin, c.addCountryConfig)
router.post('/locations/state',            ...isAdmin, c.addStateConfig)


// ── LOCATION CRUD ROUTES (SUPER ADMIN) ──────────────────────────
router.put('/locations/country',           ...isAdmin, c.updateCountryConfig)
router.delete('/locations/country',        ...isAdmin, c.deleteCountryConfig)
router.put('/locations/state',             ...isAdmin, c.updateStateConfig)
router.delete('/locations/state',          ...isAdmin, c.deleteStateConfig)
