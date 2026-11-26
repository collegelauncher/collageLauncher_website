module.exports = Object.freeze({
  ROLES: Object.freeze({
    SUPER_ADMIN: 'super_admin', ADMIN: 'admin', STUDENT: 'student',
    COLLEGE: 'college', COUNSELOR: 'counselor', AGENT: 'agent', FINANCE: 'finance'
  }),
  APPLICATION_STATUS: Object.freeze({
    PENDING:'pending', REVIEWED:'reviewed', APPROVED:'approved', REJECTED:'rejected',
    ADMITTED:'admitted', ENROLLED:'enrolled', COMPLETED:'completed', WITHDRAWN:'withdrawn'
  }),
  PAYMENT_STATUS: Object.freeze({
    PENDING:'pending', SUCCESS:'success', FAILED:'failed', REFUNDED:'refunded'
  }),
  KYC_STATUS: Object.freeze({
    NOT_SUBMITTED:'not_submitted', PENDING:'pending', APPROVED:'approved', REJECTED:'rejected'
  }),
  LEAD_STATUS: Object.freeze({
    NEW:'new', CONTACTED:'contacted', QUALIFIED:'qualified', CONVERTED:'converted', LOST:'lost'
  }),
  TICKET_STATUS: Object.freeze({
    OPEN:'open', IN_PROGRESS:'in_progress', PENDING:'pending', RESOLVED:'resolved', CLOSED:'closed'
  }),
  COMMISSION_STATUS: Object.freeze({
    PENDING:'pending', APPROVED:'approved', PAID:'paid', REJECTED:'rejected'
  }),
  WITHDRAWAL_STATUS: Object.freeze({
    PENDING:'pending', APPROVED:'approved', REJECTED:'rejected', PROCESSED:'processed'
  }),
  COLLEGE_STATUS: Object.freeze({
    PENDING:'pending', APPROVED:'approved', REJECTED:'rejected', SUSPENDED:'suspended'
  }),
  NOTIFICATION_TYPES: Object.freeze({
    SYSTEM:'system', APPLICATION:'application', PAYMENT:'payment',
    COMMISSION:'commission', ALERT:'alert', KYC:'kyc', LEAD:'lead',
    BULK:'bulk', SCHEDULED:'scheduled'
  }),
  AUDIT_ACTIONS: Object.freeze({
    CREATED:'created', UPDATED:'updated', DELETED:'deleted', VIEWED:'viewed',
    APPROVED:'approved', REJECTED:'rejected', EXPORTED:'exported', GENERATED:'generated',
    LOGIN:'login', LOGOUT:'logout', STATUS_CHANGED:'status_changed', SENT:'sent'
  }),
  AUDIT_TYPES: Object.freeze({
    USERS:'users', COLLEGES:'colleges', STUDENTS:'students', APPLICATIONS:'applications',
    LEADS:'leads', PAYMENTS:'payments', COMMISSIONS:'commissions', KYC:'kyc',
    SETTINGS:'settings', REPORTS:'reports', AUTH:'auth', NOTIFICATIONS:'notifications',
    DASHBOARD:'dashboard', ACTIVITY_LOGS:'activity_logs'
  })
})