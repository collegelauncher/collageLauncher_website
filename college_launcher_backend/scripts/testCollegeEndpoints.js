/**
 * Test Script: College API Endpoints (SuperAdmin Service)
 * Tests: create, read, update, delete, stats, courses management, approval workflow
 */

require('dotenv').config()
const mongoose = require('mongoose')
const College = require('../src/database/models/College')
const User = require('../src/database/models/User')
const superAdminService = require('../src/modules/super-admin/superAdmin.service')
const connectDB = require('../src/config/db')

const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m'
}

const log = {
  success: msg => console.log(`${colors.green}✓ ${msg}${colors.reset}`),
  error: msg => console.log(`${colors.red}✗ ${msg}${colors.reset}`),
  info: msg => console.log(`${colors.blue}ℹ ${msg}${colors.reset}`),
  test: msg => console.log(`${colors.cyan}━ ${msg}${colors.reset}`),
  header: msg => console.log(`\n${colors.yellow}═══ ${msg} ═══${colors.reset}\n`)
}

let testResults = {
  passed: 0,
  failed: 0,
  tests: []
}

const assert = (condition, testName, expected, actual) => {
  if (condition) {
    log.success(testName)
    testResults.passed++
    testResults.tests.push({ name: testName, status: 'PASS' })
  } else {
    log.error(`${testName} | Expected: ${JSON.stringify(expected)}, Got: ${JSON.stringify(actual)}`)
    testResults.failed++
    testResults.tests.push({ name: testName, status: 'FAIL', expected, actual })
  }
}

async function runTests() {
  try {
    // ════════════════════════════════════════════
    // SETUP: Connect to MongoDB
    // ════════════════════════════════════════════
    log.header('SETUP: Connecting to MongoDB')
    await connectDB()
    log.success('MongoDB connected')

    // Create a test admin user
    let adminUser = await User.findOne({ role: 'super_admin' })
    if (!adminUser) {
      adminUser = await User.create({
        name: 'Test Admin',
        email: `admin-${Date.now()}@test.com`,
        phone: `99999${Date.now().toString().slice(-5)}`,
        password: 'testpass123',
        role: 'super_admin'
      })
      log.success(`Test admin created: ${adminUser._id}`)
    } else {
      log.success(`Using existing admin: ${adminUser._id}`)
    }

    // ════════════════════════════════════════════
    // TEST 1: CREATE COLLEGE
    // ════════════════════════════════════════════
    log.header('TEST 1: CREATE COLLEGE')
    let collegeId
    try {
      const collegeData = {
        name: `Test College ${Date.now()}`,
        email: `college-${Date.now()}@test.com`,
        phone: '9999999999',
        location: {
          city: 'Mumbai',
          state: 'Maharashtra',
          country: 'India',
          address: '123 Test Street'
        },
        type: 'government',
        status: 'pending',
        createdBy: adminUser._id,
        courses: [
          {
            name: 'Bachelor of Technology',
            duration: '4 years',
            fees: 500000,
            seats: 100,
            mode: 'full_time'
          }
        ],
        rankings: {
          nirfRanking: 50,
          nirf_rank_year: 2024
        },
        establishedYear: 2005
      }

      const result = await superAdminService.createCollege(collegeData)
      collegeId = result._id
      
      assert(result._id !== undefined, 'College created with ID', 'ObjectId', typeof result._id)
      assert(result.name === collegeData.name, 'College name matches', collegeData.name, result.name)
      assert(result.status === 'pending', 'Initial status is pending', 'pending', result.status)
      log.info(`Created college ID: ${collegeId}`)
    } catch (e) {
      log.error(`CREATE COLLEGE failed: ${e.message}`)
      testResults.failed++
    }

    // ════════════════════════════════════════════
    // TEST 2: GET ALL COLLEGES
    // ════════════════════════════════════════════
    log.header('TEST 2: GET ALL COLLEGES')
    try {
      const result = await superAdminService.getAllColleges({ page: 1, limit: 10 })
      assert(Array.isArray(result.data), 'getAllColleges returns array', 'Array', typeof result.data)
      assert(result.data.length > 0, 'At least one college exists', '> 0', result.data.length)
      assert(result.pagination !== undefined, 'Pagination object exists', 'object', typeof result.pagination)
      assert(result.pagination.total !== undefined, 'Total count provided', 'number', typeof result.pagination.total)
      assert(result.pagination.page !== undefined, 'Page info provided', 'number', typeof result.pagination.page)
    } catch (e) {
      log.error(`GET ALL COLLEGES failed: ${e.message}`)
      testResults.failed++
    }

    // ════════════════════════════════════════════
    // TEST 3: GET COLLEGE BY ID
    // ════════════════════════════════════════════
    log.header('TEST 3: GET COLLEGE BY ID')
    try {
      const result = await superAdminService.getCollegeById(collegeId)
      assert(result._id.toString() === collegeId.toString(), 'College ID matches', collegeId, result._id)
      assert(result.name !== undefined, 'College name exists', 'string', typeof result.name)
      assert(result.email !== undefined, 'College email exists', 'string', typeof result.email)
      assert(result.location !== undefined, 'College location exists', 'object', typeof result.location)
    } catch (e) {
      log.error(`GET COLLEGE BY ID failed: ${e.message}`)
      testResults.failed++
    }

    // ════════════════════════════════════════════
    // TEST 4: UPDATE COLLEGE
    // ════════════════════════════════════════════
    log.header('TEST 4: UPDATE COLLEGE')
    try {
      const updateData = {
        name: `Updated Test College ${Date.now()}`,
        phone: '9876543210'
      }
      const result = await superAdminService.updateCollege(collegeId, updateData)
      assert(result.name === updateData.name, 'College name updated', updateData.name, result.name)
      assert(result.phone === updateData.phone, 'College phone updated', updateData.phone, result.phone)
    } catch (e) {
      log.error(`UPDATE COLLEGE failed: ${e.message}`)
      testResults.failed++
    }

    // ════════════════════════════════════════════
    // TEST 5: UPDATE COLLEGE STATUS
    // ════════════════════════════════════════════
    log.header('TEST 5: UPDATE COLLEGE STATUS (APPROVE)')
    try {
      const result = await superAdminService.updateCollegeStatus(collegeId, 'approved')
      assert(result.status === 'approved', 'College status updated to approved', 'approved', result.status)
      assert(result.isVerified === true, 'College marked as verified', true, result.isVerified)
      assert(result.approvedAt !== undefined, 'Approved timestamp set', 'Date', typeof result.approvedAt)
    } catch (e) {
      log.error(`UPDATE COLLEGE STATUS failed: ${e.message}`)
      testResults.failed++
    }

    // ════════════════════════════════════════════
    // TEST 6: GET COLLEGE STATS
    // ════════════════════════════════════════════
    log.header('TEST 6: GET COLLEGE STATS')
    try {
      const result = await superAdminService.getCollegeStats()
      assert(result.total !== undefined, 'Total count provided', 'number', typeof result.total)
      assert(result.active !== undefined, 'Active count provided', 'number', typeof result.active)
      assert(result.total >= result.active, 'Total >= Active', true, result.total >= result.active)
    } catch (e) {
      log.error(`GET COLLEGE STATS failed: ${e.message}`)
      testResults.failed++
    }

    // ════════════════════════════════════════════
    // TEST 7: ADD COURSE TO COLLEGE
    // ════════════════════════════════════════════
    log.header('TEST 7: ADD COURSE TO COLLEGE')
    try {
      const courseData = {
        name: 'Bachelor of Science (CS)',
        duration: '4 years',
        fees: 600000,
        seats: 80,
        mode: 'full_time',
        eligibility: '12th pass'
      }
      const result = await superAdminService.addCourseToCollege(collegeId, courseData)
      assert(result.message.includes('added'), 'Course added success message', 'added', result.message)
      assert(result.totalCourses > 0, 'Total courses count updated', '> 0', result.totalCourses)
    } catch (e) {
      log.error(`ADD COURSE failed: ${e.message}`)
      testResults.failed++
    }

    // ════════════════════════════════════════════
    // TEST 8: GET COLLEGE COURSES
    // ════════════════════════════════════════════
    log.header('TEST 8: GET COLLEGE COURSES')
    try {
      const result = await superAdminService.getCollegeCourses(collegeId)
      assert(result.collegeId.toString() === collegeId.toString(), 'College ID matches', collegeId, result.collegeId)
      assert(Array.isArray(result.courses), 'Courses is an array', 'Array', typeof result.courses)
      assert(result.totalCourses >= 1, 'At least one course exists', '>= 1', result.totalCourses)
      assert(result.courses.length > 0, 'Courses array has items', '> 0', result.courses.length)
    } catch (e) {
      log.error(`GET COLLEGE COURSES failed: ${e.message}`)
      testResults.failed++
    }

    // ════════════════════════════════════════════
    // TEST 9: UPDATE COLLEGE COURSE
    // ════════════════════════════════════════════
    log.header('TEST 9: UPDATE COLLEGE COURSE')
    try {
      const updateData = { seats: 120 }
      const result = await superAdminService.updateCollegeCourse(collegeId, 1, updateData)
      assert(result.course.seats === 120, 'Course seats updated', 120, result.course.seats)
      assert(result.message.includes('updated'), 'Update success message', 'updated', result.message)
    } catch (e) {
      log.error(`UPDATE COURSE failed: ${e.message}`)
      testResults.failed++
    }

    // ════════════════════════════════════════════
    // TEST 10: GET COLLEGE APPROVAL REQUESTS
    // ════════════════════════════════════════════
    log.header('TEST 10: GET COLLEGE APPROVAL REQUESTS')
    try {
      const result = await superAdminService.getCollegeApprovalRequests({ page: 1, limit: 10 })
      assert(Array.isArray(result.data), 'Returns array of colleges', 'Array', typeof result.data)
      assert(result.total !== undefined, 'Total count provided', 'number', typeof result.total)
      assert(result.totalPages !== undefined, 'Total pages provided', 'number', typeof result.totalPages)
    } catch (e) {
      log.error(`GET APPROVAL REQUESTS failed: ${e.message}`)
      testResults.failed++
    }

    // ════════════════════════════════════════════
    // TEST 11: DELETE COLLEGE COURSE
    // ════════════════════════════════════════════
    log.header('TEST 11: DELETE COLLEGE COURSE')
    try {
      const result = await superAdminService.deleteCollegeCourse(collegeId, 1)
      assert(result.message.includes('deleted'), 'Course deleted success message', 'deleted', result.message)
    } catch (e) {
      log.error(`DELETE COURSE failed: ${e.message}`)
      testResults.failed++
    }

    // ════════════════════════════════════════════
    // TEST 12: EXPORT COLLEGES
    // ════════════════════════════════════════════
    log.header('TEST 12: EXPORT COLLEGES (CSV)')
    try {
      const result = await superAdminService.exportColleges({ page: 1, limit: 100 })
      assert(typeof result === 'string', 'Export returns CSV string', 'string', typeof result)
      assert(result.includes('College,'), 'CSV has header row', true, result.includes('College,'))
    } catch (e) {
      log.error(`EXPORT COLLEGES failed: ${e.message}`)
      testResults.failed++
    }

    // ════════════════════════════════════════════
    // TEST 13: DELETE COLLEGE
    // ════════════════════════════════════════════
    log.header('TEST 13: DELETE COLLEGE')
    try {
      const result = await superAdminService.deleteCollege(collegeId)
      assert(result.message.includes('deleted'), 'Delete success message', 'deleted', result.message)
      
      // Verify college is soft-deleted
      const deleted = await College.findById(collegeId)
      assert(deleted !== null && deleted.isDeleted === true, 'College is soft-deleted', true, deleted ? deleted.isDeleted : null)
    } catch (e) {
      log.error(`DELETE COLLEGE failed: ${e.message}`)
      testResults.failed++
    }

    // ════════════════════════════════════════════
    // CLEANUP
    // ════════════════════════════════════════════
    log.header('CLEANUP')
    await User.deleteOne({ _id: adminUser._id })
    log.success('Test admin user deleted')

  } catch (e) {
    log.error(`Fatal error: ${e.message}`)
    console.error(e)
  } finally {
    // ════════════════════════════════════════════
    // FINAL REPORT
    // ════════════════════════════════════════════
    log.header('TEST SUMMARY')
    console.log(`${colors.green}Passed: ${testResults.passed}${colors.reset}`)
    console.log(`${colors.red}Failed: ${testResults.failed}${colors.reset}`)
    console.log(`Total: ${testResults.passed + testResults.failed}`)
    
    if (testResults.failed === 0) {
      log.success('\n🎉 ALL TESTS PASSED!')
    } else {
      log.error(`\n⚠️  ${testResults.failed} test(s) failed`)
    }

    await mongoose.connection.close()
    process.exit(testResults.failed === 0 ? 0 : 1)
  }
}

runTests()
