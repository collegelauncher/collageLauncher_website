import {
  RiHomeLine,
  RiUserLine,
  RiSettingsLine,
  RiShieldLine,
  RiBook2Line,
  RiCheckboxLine,
  RiFileListLine,
  RiMoneyRupeeCircleLine,
  RiCashLine,
  RiBankCardLine,
  RiUserSharedLine,
  RiBarChart2Line,
  RiRobotLine,
  RiNotificationLine,
  RiCustomerServiceLine,
  RiVerifiedBadgeLine,
  RiArticleLine,
  RiDashboardLine,
  RiBuildingLine,
  RiTeamLine,
  RiNotification3Line,
  RiSecurePaymentLine,
  RiShieldCheckLine,
  RiCustomerService2Line,
  RiPhoneLine,
  RiCalendarLine,
  RiRefund2Line,
  RiPieChartLine,
  RiWalletLine,
  RiExchangeLine,
  RiQuestionAnswerLine,
  RiSearchLine,
  RiCompassLine,
} from "react-icons/ri";


export const superAdminRoutes = [
  {
    name: "Dashboard",
    path: "/dashboard",
    icon: RiHomeLine,
  },
  {
    name: "Users",
    path: "/dashboard/users",
    icon: RiUserLine,
  },
  {
    name: "Students",
    path: "/dashboard/students",
    icon: RiUserLine,
  },
  {
    name: "Applications",
    path: "/dashboard/applications",
    icon: RiFileListLine,
  },
  {
    name: "Colleges",
    path: "/dashboard/colleges",
    icon: RiBook2Line,
  },
  {
    name: "CRM & Leads",
    path: "/dashboard/leads",
    icon: RiCheckboxLine,
    subRoutes: [
      { name: "Kanban Pipeline", path: "/dashboard/leads/pipeline" },
      { name: "All Leads", path: "/dashboard/leads" },
      { name: "Automations", path: "/dashboard/automations" },
      { name: "CRM Funnel", path: "/dashboard/reports/crm" },
      { name: "Communications", path: "/dashboard/communications" },
    ]
  },
  {
    name: "Counselors",
    path: "/dashboard/counselors",
    icon: RiUserLine,
  },
  {
    name: "Agents",
    path: "/dashboard/agents",
    icon: RiUserSharedLine,
  },
  {
    name: "Payments",
    path: "/dashboard/payments",
    icon: RiMoneyRupeeCircleLine,
  },
  {
    name: "Invoices",
    path: "/dashboard/invoices",
    icon: RiFileListLine,
  },
  {
    name: "Payouts",
    path: "/dashboard/payouts",
    icon: RiBankCardLine,
  },
  {
    name: "Commissions",
    path: "/dashboard/commissions",
    icon: RiCashLine,
  },
  {
    name: "Reports",
    path: "/dashboard/reports",
    icon: RiBarChart2Line,
  },
  {
    name: "AI",
    path: "/dashboard/ai",
    icon: RiRobotLine,
  },
  {
    name: "CMS",
    path: "/dashboard/cms",
    icon: RiArticleLine,
  },
  {
    name: "Entrance Exams",
    path: "/dashboard/cms/exams",
    icon: RiBook2Line,
  },
  {
    name: "Support",
    path: "/dashboard/support",
    icon: RiCustomerServiceLine,
  },
  {
    name: "Verification",
    path: "/dashboard/verification",
    icon: RiVerifiedBadgeLine,
  },
  {
    name: "Transactions",
    path: "/dashboard/transactions",
    icon: RiExchangeLine,
  },
  {
    name: "Refunds",
    path: "/dashboard/refunds",
    icon: RiRefund2Line,
  },
  {
    name: "Commission Rules",
    path: "/dashboard/commission-rules",
    icon: RiSettingsLine,
  },
  {
    name: "Support Queries",
    path: "/dashboard/support/queries",
    icon: RiQuestionAnswerLine,
  },
  {
    name: "Notifications",
    path: "/dashboard/notifications",
    icon: RiNotificationLine,
  },
  {
    name: "Approvals",
    path: "/dashboard/college-approvals",
    icon: RiCheckboxLine,
  },
  {
    name: "Roles",
    path: "/dashboard/roles",
    icon: RiShieldLine,
  },
  {
    name: "Settings",
    path: "/dashboard/settings",
    icon: RiSettingsLine,
  },
];

export const studentRoutes = [
  {
    name: "Dashboard",
    path: "/dashboard/student",
    icon: RiDashboardLine,
  },

  {
    name: "My Applications",
    path: "/dashboard/student/applications",
    icon: RiFileListLine,
  },

  {
    name: "Recommended Colleges",
    path: "/dashboard/student/colleges",
    icon: RiBuildingLine,
  },

  {
    name: "College Search",
    path: "/dashboard/student/college-search",
    icon: RiSearchLine,
  },

  {
    name: "Counseling",
    path: "/dashboard/student/counseling",
    icon: RiTeamLine,
  },

  {
    name: "KYC Verification",
    path: "/dashboard/student/kyc",
    icon: RiShieldCheckLine,
  },

  {
    name: "Payments",
    path: "/dashboard/student/payments",
    icon: RiSecurePaymentLine,
  },

  {
    name: "Notifications",
    path: "/dashboard/student/notifications",
    icon: RiNotification3Line,
  },

  {
    name: "Support Tickets",
    path: "/dashboard/student/tickets",
    icon: RiCustomerService2Line,
  },

  {
    name: "Profile",
    path: "/dashboard/student/profile",
    icon: RiUserLine,
  },
];

export const financeRoutes = [
  { name: "Dashboard",    path: "/dashboard/finance/dashboard",     icon: RiDashboardLine },
  { name: "Payments",     path: "/dashboard/finance/payments",      icon: RiMoneyRupeeCircleLine },
  { name: "Invoices",     path: "/dashboard/finance/invoices",      icon: RiFileListLine },
  { name: "Refunds",      path: "/dashboard/finance/refunds",       icon: RiRefund2Line },
  { name: "Commissions",  path: "/dashboard/finance/commissions",   icon: RiCashLine },
  { name: "Payouts",      path: "/dashboard/finance/payouts",       icon: RiBankCardLine },
  { name: "GST Reports",  path: "/dashboard/finance/gst-reports",   icon: RiPieChartLine },
  { name: "Transactions", path: "/dashboard/finance/transactions",  icon: RiExchangeLine },
  { name: "Revenue",      path: "/dashboard/finance/revenue",       icon: RiBarChart2Line },
  { name: "Wallets",      path: "/dashboard/finance/wallets",       icon: RiWalletLine },
  { name: "Notifications",path: "/dashboard/finance/notifications", icon: RiNotification3Line },
];


export const counselorRoutes = [
  {
    name: "Dashboard",
    path: "/dashboard/counselor",
    icon: RiDashboardLine,
  },
  {
    name: "My Students",
    path: "/dashboard/counselor/students",
    icon: RiUserLine,
  },
  {
    name: "My Leads",
    path: "/dashboard/counselor/leads",
    icon: RiCheckboxLine,
  },
  {
    name: "Applications",
    path: "/dashboard/counselor/applications",
    icon: RiFileListLine,
  },
  {
    name: "Calls",
    path: "/dashboard/counselor/calls",
    icon: RiPhoneLine,
  },
  {
    name: "Sessions",
    path: "/dashboard/counselor/sessions",
    icon: RiCalendarLine,
  },
  {
    name: "Tickets",
    path: "/dashboard/counselor/tickets",
    icon: RiCustomerService2Line,
  },
  {
    name: "Performance",
    path: "/dashboard/counselor/performance",
    icon: RiBarChart2Line,
  },
  {
    name: "Notifications",
    path: "/dashboard/counselor/notifications",
    icon: RiNotification3Line,
  },
  {
    name: "Profile",
    path: "/dashboard/counselor/profile",
    icon: RiUserLine,
  },
];

export const agentRoutes = [
  {
    name: "Dashboard",
    path: "/dashboard/agent",
    icon: RiDashboardLine,
  },
  {
    name: "My Students",
    path: "/dashboard/agent/students",
    icon: RiUserLine,
  },
  {
    name: "Leads",
    path: "/dashboard/agent/leads",
    icon: RiCheckboxLine,
  },
  {
    name: "Earnings",
    path: "/dashboard/agent/earnings",
    icon: RiMoneyRupeeCircleLine,
  },
  {
    name: "Commissions",
    path: "/dashboard/agent/commissions",
    icon: RiCashLine,
  },
  {
    name: "Wallet",
    path: "/dashboard/agent/wallet",
    icon: RiWalletLine,
  },
  {
    name: "Payouts",
    path: "/dashboard/agent/payouts",
    icon: RiBankCardLine,
  },
  {
    name: "Performance",
    path: "/dashboard/agent/performance",
    icon: RiBarChart2Line,
  },
  {
    name: "Referrals",
    path: "/dashboard/agent/referral",
    icon: RiUserSharedLine,
  },
  {
    name: "KYC Verification",
    path: "/dashboard/agent/kyc",
    icon: RiShieldCheckLine,
  },
  {
    name: "Notifications",
    path: "/dashboard/agent/notifications",
    icon: RiNotification3Line,
  },
  {
    name: "Profile",
    path: "/dashboard/agent/profile",
    icon: RiUserLine,
  },
];

export const collegeAdminRoutes = [
  {
    name: "Dashboard",
    path: "/dashboard/college",
    icon: RiDashboardLine,
  },
  {
    name: "Colleges",
    path: "/dashboard/college/colleges",
    icon: RiBook2Line,
  },
  {
    name: "Applications",
    path: "/dashboard/college/applications",
    icon: RiFileListLine,
  },
  {
    name: "Leads",
    path: "/dashboard/college/leads",
    icon: RiCheckboxLine,
  },
  {
    name: "Invoices",
    path: "/dashboard/college/invoices",
    icon: RiFileListLine,
  },
  {
    name: "Communication",
    path: "/dashboard/college/communication",
    icon: RiUserSharedLine,
  },
  {
    name: "Courses",
    path: "/dashboard/college/courses",
    icon: RiBook2Line,
  },
  {
    name: "Settings",
    path: "/dashboard/college/settings",
    icon: RiSettingsLine,
  },
];

export const dashboardRoutes = superAdminRoutes;
