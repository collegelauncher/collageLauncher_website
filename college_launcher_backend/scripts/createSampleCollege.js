require('dotenv').config()
const mongoose = require('mongoose')
const connectDB = require('../src/config/db')
const User = require('../src/database/models/User')
const College = require('../src/database/models/College')

const run = async () => {
  try {
    await connectDB()
    console.log('Connected to MongoDB')

    const adminEmail = process.env.SUPER_ADMIN_EMAIL
    if (!adminEmail) {
      throw new Error('SUPER_ADMIN_EMAIL is required in .env')
    }

    let admin = await User.findOne({ email: adminEmail.toLowerCase() })
    if (!admin) {
      admin = await User.create({
        name: process.env.SUPER_ADMIN_NAME || 'Super Admin',
        email: adminEmail.toLowerCase(),
        phone: '9999999999',
        password: process.env.SUPER_ADMIN_PASSWORD || 'SuperAdmin@123',
        role: 'super_admin',
        isActive: true,
        isVerified: true,
        isDeleted: false
      })
      console.log('Created super admin user:', admin.email)
    }

    const collegeData = {
      name: 'Example Global Institute of Technology',
      slug: 'example-global-institute-of-technology',
      email: 'admissions@exampleglobal.edu',
      phone: '+91-98765-43210',
      website: 'https://exampleglobal.edu',
      logo: 'https://exampleglobal.edu/assets/logo.png',
      bannerImage: 'https://exampleglobal.edu/assets/banner.jpg',
      description: 'Example Global Institute of Technology is a premier institute offering top-tier engineering and management programs with world-class campus facilities.',
      type: 'private',
      establishedYear: 1998,
      affiliatedUniversity: 'Example International University',
      accreditation: ['NAAC A++', 'AICTE'],
      approvedBy: ['UGC', 'AICTE'],
      genderAccepted: 'coed',
      campusSize: '250 Acres',
      totalFaculty: 420,
      totalStudents: 8200,
      hostelAvailable: true,
      entranceExamsAccepted: ['JEE Main', 'GATE', 'CAT'],
      location: {
        street: '123 Campus Drive',
        city: 'Bengaluru',
        state: 'Karnataka',
        country: 'India',
        pincode: '560001',
        coordinates: { lat: 12.9716, lng: 77.5946 }
      },
      ranking: 12,
      nirfRanking: 9,
      nirfYear: 2025,
      rankings: [
        { body: 'NIRF', rank: 9, year: 2025, category: 'Overall' },
        { body: 'QS', rank: 120, year: 2025, category: 'Global' }
      ],
      courses: [
        {
          name: 'B.Tech Computer Science and Engineering',
          duration: '4 years',
          fees: 240000,
          minFees: 220000,
          maxFees: 260000,
          seats: 180,
          eligibility: '10+2 with PCM and JEE Main score',
          mode: 'full_time',
          entranceExams: ['JEE Main'],
          specializations: ['AI & ML', 'Data Science', 'Cybersecurity'],
          studyMode: 'Regular',
          highlights: ['Top research labs', 'Industry mentorship', 'High placement rate']
        },
        {
          name: 'MBA Business Analytics',
          duration: '2 years',
          fees: 650000,
          seats: 120,
          eligibility: 'Bachelor degree and valid CAT/MAT score',
          mode: 'full_time',
          entranceExams: ['CAT', 'MAT'],
          specializations: ['Business Analytics', 'FinTech'],
          studyMode: 'Regular',
          highlights: ['Live industry projects', 'Global immersion program']
        }
      ],
      facilities: ['Library', 'Hostel', 'Sports Complex', 'Incubation Center', 'Cafeteria'],
      placementPercentage: 94,
      averagePackage: 1250000,
      medianPackage: 980000,
      highestPackage: 2600000,
      topRecruiters: ['Google', 'Microsoft', 'Amazon', 'Goldman Sachs'],
      placementStats: [
        { year: 2024, level: 'UG', highestPackage: 2600000, averagePackage: 1300000, medianPackage: 980000, totalStudents: 180, studentsPlaced: 176, companiesVisited: 270, offersTotal: 530, placementPercentage: 97 },
        { year: 2023, level: 'PG', highestPackage: 1800000, averagePackage: 1100000, medianPackage: 900000, totalStudents: 120, studentsPlaced: 114, companiesVisited: 180, offersTotal: 260, placementPercentage: 95 }
      ],
      internshipStats: {
        totalStudents: 420,
        studentsRegistered: 400,
        companiesParticipated: 160,
        highestStipend: 175000,
        averageStipend: 42000
      },
      avgFeePerYear: 210000,
      specialties: [
        { icon: '🏆', label: 'Rankings', title: 'Top 10 National Ranking', description: 'Consistently ranked in the top 10 for engineering in India.' },
        { icon: '💡', label: 'Innovation', title: 'Startup Incubator', description: 'Support for early-stage startups with seed funding and mentorship.' }
      ],
      applicationProcess: ['Check eligibility', 'Register on official website', 'Fill application form', 'Upload documents', 'Pay application fee'],
      cutoffs: [
        { programName: 'B.Tech CSE', openingRank: 1200, closingRank: 4500, category: 'General', year: 2025, exam: 'JEE Advanced' },
        { programName: 'B.Tech ECE', openingRank: 2100, closingRank: 7200, category: 'General', year: 2025, exam: 'JEE Advanced' }
      ],
      events: [
        { course: 'B.Tech', title: 'JEE Advanced registrations open', date: '2026-04-01', status: 'upcoming', isConfirmed: true },
        { course: 'MBA', title: 'CAT preparation workshop', date: '2026-05-15', status: 'upcoming', isConfirmed: false }
      ],
      schedules: [
        { examName: 'JEE Advanced', rows: [{ event: 'Registration opens', date: '2026-01-10' }, { event: 'Exam date', date: '2026-04-23' }] }
      ],
      gallery: [
        { url: 'https://exampleglobal.edu/media/campus-1.jpg', caption: 'Main campus entrance', type: 'campus' },
        { url: 'https://exampleglobal.edu/media/library.jpg', caption: 'Central library', type: 'library' }
      ],
      reviews: [
        { reviewerName: 'Ananya Sharma', course: 'B.Tech CSE', batch: '2022', rating: 5, infraRating: 4.8, facultyRating: 4.9, placementRating: 4.7, hostelRating: 4.6, comment: 'Excellent faculty and placement support.', isVerified: true, date: new Date() },
        { reviewerName: 'Rohan Gupta', course: 'MBA BA', batch: '2023', rating: 4.7, infraRating: 4.5, facultyRating: 4.8, placementRating: 4.6, hostelRating: 4.4, comment: 'Great analytics program with strong industry links.', isVerified: false, date: new Date() }
      ],
      overallRating: 4.8,
      infraRating: 4.7,
      facultyRating: 4.8,
      placementRating: 4.7,
      hostelRating: 4.5,
      faqs: [
        { question: 'What is the admission deadline?', answer: 'The admission deadline is June 15, 2026.' },
        { question: 'Are scholarships available?', answer: 'Yes, merit-based scholarships are available for top performers.' }
      ],
      newsUpdates: [
        { title: 'New research center launched', content: 'Example Global launched a new AI research center in partnership with industry leaders.', date: '2026-02-10', isPinned: true },
        { title: 'Placement season success', content: '94% of eligible students received placement offers in 2025.', date: '2025-12-20', isPinned: false }
      ],
      scholarships: [
        { name: 'Merit Scholarship', description: 'Up to 50% tuition support for top 5% students.', amount: 500000, eligibility: 'Top 5 percentile of entrance exam rank', deadline: '2026-06-30' },
        { name: 'Women in STEM Scholarship', description: 'Special scholarship for female students in engineering.', amount: 250000, eligibility: 'Female candidates with strong academic record', deadline: '2026-07-15' }
      ],
      notableAlumni: ['Dr. Aarti Mehra', 'Mr. Sameer Singh', 'Ms. Kriti Patel'],
      status: 'approved',
      isVerified: true,
      contractStartDate: '2026-01-01',
      contractEndDate: '2027-01-01',
      billingCycle: 'yearly',
      listingFee: 150000,
      createdBy: admin._id
    }

    const existing = await College.findOne({ slug: collegeData.slug })
    if (existing) {
      console.log('College already exists with slug:', collegeData.slug)
      console.log('Existing college id:', existing._id.toString())
    } else {
      const college = await College.create(collegeData)
      console.log('College created successfully:')
      console.log('  id:', college._id.toString())
      console.log('  name:', college.name)
    }
  } catch (err) {
    console.error('Error creating college:', err)
  } finally {
    await mongoose.disconnect()
    process.exit(0)
  }
}

run()
