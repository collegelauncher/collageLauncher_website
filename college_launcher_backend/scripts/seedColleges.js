require('dotenv').config()
const mongoose = require('mongoose')
const connectDB = require('../src/config/db')
const College = require('../src/database/models/College')
const User = require('../src/database/models/User')

const collegesData = [
  {
    name: "Graphic Era",
    slug: "graphic-era",
    description: "Graphic Era (Deemed to be University) is a premier educational institution in Dehradun, Uttarakhand, offering quality education in engineering, management, and other disciplines.",
    type: "private",
    status: "approved",
    establishedYear: 1993,
    location: {
      street: "Bell Road, Clement Town",
      city: "Dehradun",
      state: "Uttarakhand",
      country: "India",
      pincode: "248002"
    },
    ranking: 28,
    nirfRanking: 28,
    courses: [
      {
        name: "Bachelor of Technology",
        duration: "4 years",
        fees: 180000,
        eligibility: "Class 12th with PCM, JEE Main",
        mode: "full_time",
        studyMode: "Regular"
      },
      {
        name: "Master of Business Administration",
        duration: "2 years",
        fees: 250000,
        eligibility: "Graduation, CAT/MAT",
        mode: "full_time",
        studyMode: "Regular"
      }
    ],
    facilities: ["Modern Labs", "Library", "Hostels", "Sports Complex", "Wi-Fi Campus"],
    highlights: ["NAAC A+ Accredited", "Good Placements", "Industry Tie-ups"],
    placementPercentage: 92,
    averagePackage: 600000
  },
  {
    name: "DIT Dehradun",
    slug: "dit-dehradun",
    description: "DIT (Dehradun Institute of Technology) is a well-known engineering college in Uttarakhand, part of the renowned Bipin Tripathi Kumaon Institute of Technology group.",
    type: "private",
    status: "approved",
    establishedYear: 1998,
    location: {
      street: "Chakrata Road",
      city: "Dehradun",
      state: "Uttarakhand",
      country: "India",
      pincode: "248009"
    },
    ranking: 75,
    nirfRanking: 75,
    courses: [
      {
        name: "Bachelor of Technology",
        duration: "4 years",
        fees: 120000,
        eligibility: "Class 12th with PCM",
        mode: "full_time",
        studyMode: "Regular"
      }
    ],
    facilities: ["Computer Labs", "Library", "Workshop", "Hostels", "Transport"],
    highlights: ["Experienced Faculty", "Placement Cell", "Industry Projects"],
    placementPercentage: 88,
    averagePackage: 500000
  },
  {
    name: "Uttaranchal University",
    slug: "uttaranchal-university",
    description: "Uttaranchal University is a private university located in Dehradun, Uttarakhand, offering a wide range of programs in engineering, management, law, agriculture and more.",
    type: "private",
    status: "approved",
    establishedYear: 2013,
    location: {
      street: "Prem Nagar",
      city: "Dehradun",
      state: "Uttarakhand",
      country: "India",
      pincode: "248007"
    },
    ranking: 58,
    nirfRanking: 58,
    courses: [
      {
        name: "Bachelor of Technology",
        duration: "4 years",
        fees: 100000,
        eligibility: "Class 12th, JEE Main or CUET",
        mode: "full_time",
        studyMode: "Regular"
      }
    ],
    facilities: ["Smart Classrooms", "Central Library", "Hostels", "Sports Complex"],
    highlights: ["NAAC A+ Grade", "Multiple Courses", "Research Centers"],
    placementPercentage: 90,
    averagePackage: 550000
  },
  {
    name: "Shivalik College",
    slug: "shivalik-college",
    description: "Shivalik College of Engineering and Technology is located in Dehradun and offers quality technical education with emphasis on practical learning and industry exposure.",
    type: "private",
    status: "approved",
    establishedYear: 2006,
    location: {
      street: "Village - Mehuwa, Near ISBT",
      city: "Dehradun",
      state: "Uttarakhand",
      country: "India",
      pincode: "248001"
    },
    ranking: 95,
    nirfRanking: 95,
    courses: [
      {
        name: "Bachelor of Technology",
        duration: "4 years",
        fees: 90000,
        eligibility: "Class 12th with PCM",
        mode: "full_time",
        studyMode: "Regular"
      }
    ],
    facilities: ["Lab Facilities", "Library", "Hostel", "Transport Facility"],
    highlights: ["Industry Oriented", "Placement Assistance", "Scholarships"],
    placementPercentage: 85,
    averagePackage: 450000
  },
  {
    name: "Tula's Institute",
    slug: "tula-college",
    description: "Tula's Institute is a premier engineering and management college in Dehradun, Uttarakhand, known for its academic excellence and modern infrastructure.",
    type: "private",
    status: "approved",
    establishedYear: 2006,
    location: {
      street: "Dhoolkot, Chakrata Road",
      city: "Dehradun",
      state: "Uttarakhand",
      country: "India",
      pincode: "248011"
    },
    ranking: 82,
    nirfRanking: 82,
    courses: [
      {
        name: "Bachelor of Technology",
        duration: "4 years",
        fees: 110000,
        eligibility: "Class 12th with PCM",
        mode: "full_time",
        studyMode: "Regular"
      }
    ],
    facilities: ["Digital Classrooms", "Central Library", "Hostels", "Sports Complex"],
    highlights: ["NAAC A Grade", "Top Recruiters", "Modern Labs"],
    placementPercentage: 89,
    averagePackage: 480000
  },
  {
    name: "JBIT College",
    slug: "jbit-college",
    description: "JB Institute of Technology (JBIT) is a prominent engineering college in Dehradun, offering quality technical education with strong industry connections.",
    type: "private",
    status: "approved",
    establishedYear: 2006,
    location: {
      street: "Village Nanda Ki Dhaani, Near ISBT",
      city: "Dehradun",
      state: "Uttarakhand",
      country: "India",
      pincode: "248001"
    },
    ranking: 105,
    nirfRanking: 105,
    courses: [
      {
        name: "Bachelor of Technology",
        duration: "4 years",
        fees: 85000,
        eligibility: "Class 12th with PCM",
        mode: "full_time",
        studyMode: "Regular"
      }
    ],
    facilities: ["Computer Labs", "Library", "Hostel", "Transport"],
    highlights: ["Quality Education", "Experienced Faculty", "Placement Support"],
    placementPercentage: 82,
    averagePackage: 400000
  }
]

const seed = async () => {
  try {
    await connectDB()
    console.log('Connected to DB for seeding colleges...')
    
    const admin = await User.findOne({ role: 'super_admin' })
    const createdBy = admin ? admin._id : new mongoose.Types.ObjectId()

    for (const c of collegesData) {
      await College.findOneAndUpdate(
        { slug: c.slug },
        { ...c, createdBy },
        { upsert: true, new: true }
      )
      console.log(`Upserted college: ${c.name} (${c.slug})`)
    }

    console.log('Colleges seeded successfully.')
    process.exit(0)
  } catch (err) {
    console.error('Error seeding colleges:', err)
    process.exit(1)
  }
}

seed()
