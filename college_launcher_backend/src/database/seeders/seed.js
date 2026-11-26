require('dotenv').config()

const connectDB = require('../../config/db')
const User = require('../models/User')
const Role = require('../models/Role')
const Permission = require('../models/Permission')
const GeneralSettings = require('../models/GeneralSettings')
const PlatformSettings = require('../models/PlatformSettings')
const CommissionSettings = require('../models/CommissionSettings')
const { ROLES } = require('../../config/constants')

// ─────────────────────────────────────────
// SEED SUPER ADMIN
// ─────────────────────────────────────────
const seedSuperAdmin = async () => {
  const email = process.env.SUPER_ADMIN_EMAIL
  const name = process.env.SUPER_ADMIN_NAME
  const password = process.env.SUPER_ADMIN_PASSWORD

  if (!email || !password || !name) {
    throw new Error(
      'Missing SUPER_ADMIN_EMAIL, SUPER_ADMIN_NAME, or SUPER_ADMIN_PASSWORD in .env'
    )
  }

  const exists = await User.findOne({ email: email.toLowerCase() })

  if (!exists) {
    await User.create({
      name,
      email: email.toLowerCase(),
      phone: '9999999999',
      password,           // pre-save hook hashes this
      role: ROLES.SUPER_ADMIN,
      isActive: true,
      isVerified: true,
      isDeleted: false
    })
    console.log(`  ✓ Super admin created: ${email}`)
  } else {
    console.log(`  ✓ Super admin already exists: ${email}`)
  }
}

// ─────────────────────────────────────────
// SEED ROLES
// ─────────────────────────────────────────
const seedRoles = async () => {
  const rolesToSeed = [
    {
      name: 'SUPER_ADMIN',
      value: 'super_admin',
      permissions: ['*'],
      description: 'Full platform access',
      isSystem: true
    },
    {
      name: 'ADMIN',
      value: 'admin',
      permissions: ['*'],
      description: 'Administrative access',
      isSystem: true
    },
    {
      name: 'STUDENT',
      value: 'student',
      permissions: [
        'students.read',
        'applications.read',
        'colleges.read'
      ],
      description: 'Student portal access',
      isSystem: true
    },
    {
      name: 'COLLEGE',
      value: 'college',
      permissions: [
        'colleges.read',
        'colleges.update',
        'applications.read',
        'applications.update'
      ],
      description: 'College portal access',
      isSystem: true
    },
    {
      name: 'COUNSELOR',
      value: 'counselor',
      permissions: [
        'students.read',
        'students.update',
        'leads.read',
        'leads.update',
        'applications.read'
      ],
      description: 'Counselor portal access',
      isSystem: true
    },
    {
      name: 'AGENT',
      value: 'agent',
      permissions: [
        'leads.read',
        'leads.create',
        'colleges.read',
        'commissions.read'
      ],
      description: 'Agent portal access',
      isSystem: true
    },
    {
      name: 'FINANCE',
      value: 'finance',
      permissions: [
        'payments.read',
        'payments.update',
        'invoices.read',
        'invoices.create',
        'commissions.read',
        'withdrawals.read',
        'withdrawals.update'
      ],
      description: 'Finance portal access',
      isSystem: true
    }
  ]

  for (const r of rolesToSeed) {
    await Role.findOneAndUpdate(
      { value: r.value },
      { $setOnInsert: r },
      { upsert: true, new: true }
    )
  }

  console.log(`  ✓ 7 roles seeded (upsert — no duplicates)`)
}

// ─────────────────────────────────────────
// SEED DEFAULT PERMISSIONS
// ─────────────────────────────────────────
const seedPermissions = async () => {
  const permissionsToSeed = [
    // Students
    { name: 'students.read',   category: 'students',     description: 'View students' },
    { name: 'students.create', category: 'students',     description: 'Create students' },
    { name: 'students.update', category: 'students',     description: 'Update students' },
    { name: 'students.delete', category: 'students',     description: 'Delete students' },
    // Colleges
    { name: 'colleges.read',   category: 'colleges',     description: 'View colleges' },
    { name: 'colleges.create', category: 'colleges',     description: 'Create colleges' },
    { name: 'colleges.update', category: 'colleges',     description: 'Update colleges' },
    { name: 'colleges.delete', category: 'colleges',     description: 'Delete colleges' },
    // Applications
    { name: 'applications.read',   category: 'applications', description: 'View applications' },
    { name: 'applications.create', category: 'applications', description: 'Create applications' },
    { name: 'applications.update', category: 'applications', description: 'Update applications' },
    { name: 'applications.delete', category: 'applications', description: 'Delete applications' },
    // Leads
    { name: 'leads.read',   category: 'leads', description: 'View leads' },
    { name: 'leads.create', category: 'leads', description: 'Create leads' },
    { name: 'leads.update', category: 'leads', description: 'Update leads' },
    { name: 'leads.delete', category: 'leads', description: 'Delete leads' },
    // Payments
    { name: 'payments.read',   category: 'payments', description: 'View payments' },
    { name: 'payments.update', category: 'payments', description: 'Update payments' },
    // Invoices
    { name: 'invoices.read',   category: 'invoices', description: 'View invoices' },
    { name: 'invoices.create', category: 'invoices', description: 'Create invoices' },
    // Commissions
    { name: 'commissions.read',   category: 'commissions', description: 'View commissions' },
    { name: 'commissions.update', category: 'commissions', description: 'Update commissions' },
    // Withdrawals
    { name: 'withdrawals.read',   category: 'withdrawals', description: 'View withdrawals' },
    { name: 'withdrawals.update', category: 'withdrawals', description: 'Process withdrawals' },
    // KYC
    { name: 'kyc.read',   category: 'kyc', description: 'View KYC documents' },
    { name: 'kyc.update', category: 'kyc', description: 'Approve/reject KYC' },
    // Reports
    { name: 'reports.read',     category: 'reports', description: 'View reports' },
    { name: 'reports.generate', category: 'reports', description: 'Generate reports' },
    // Settings
    { name: 'settings.read',   category: 'settings', description: 'View settings' },
    { name: 'settings.update', category: 'settings', description: 'Update settings' },
    // Users
    { name: 'users.read',   category: 'users', description: 'View users' },
    { name: 'users.create', category: 'users', description: 'Create users' },
    { name: 'users.update', category: 'users', description: 'Update users' },
    { name: 'users.delete', category: 'users', description: 'Delete users' }
  ]

  for (const p of permissionsToSeed) {
    await Permission.findOneAndUpdate(
      { name: p.name },
      { $setOnInsert: p },
      { upsert: true, new: true }
    )
  }

  console.log(`  ✓ ${permissionsToSeed.length} permissions seeded`)
}

// ─────────────────────────────────────────
// SEED DEFAULT SETTINGS
// ─────────────────────────────────────────
const seedSettings = async () => {
  await GeneralSettings.findOneAndUpdate(
    { key: 'general' },
    { $setOnInsert: { key: 'general' } },
    { upsert: true, new: true }
  )
  console.log('  ✓ GeneralSettings seeded')

  await PlatformSettings.findOneAndUpdate(
    { key: 'platform' },
    { $setOnInsert: { key: 'platform' } },
    { upsert: true, new: true }
  )
  console.log('  ✓ PlatformSettings seeded')

  await CommissionSettings.findOneAndUpdate(
    { key: 'commission' },
    { $setOnInsert: { key: 'commission' } },
    { upsert: true, new: true }
  )
  console.log('  ✓ CommissionSettings seeded')
}

// ─────────────────────────────────────────
// MAIN
// ─────────────────────────────────────────
const runSeed = async () => {
  try {
    console.log('\n🌱 CollegeLauncher — Database Seeder')
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')

    await connectDB()
    console.log('\n📦 Seeding data...\n')

    await seedSuperAdmin()
    await seedRoles()
    await seedPermissions()
    await seedSettings()

    console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
    console.log('✅ Seeded: 1 super admin, 7 roles, 3 settings')
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n')

    process.exit(0)
  } catch (err) {
    console.error('\n❌ Seeder failed:', err.message)
    console.error(err)
    process.exit(1)
  }
}

runSeed()
