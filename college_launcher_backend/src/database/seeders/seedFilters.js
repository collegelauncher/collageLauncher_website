require('dotenv').config()
const connectDB = require('../../config/db')
const CollegeFilterConfig = require('../models/CollegeFilterConfig')

const seedFilters = async () => {
  const filterConfig = {
    key: 'college_filters',
    studyModes: ["On Campus", "Distance Learning", "Online", "International"],
    studyModesHome: ["On-Campus Degree", "Online Degree", "International Degree", "Distance Degree"],
    streams: [
      "Arts", "Management", "Engineering", "Science", "Commerce",
      "Computer", "Education", "Medical", "Pharmacy", "Law",
      "Architecture", "Paramedical", "Design", "Dental",
      "Hotel Management", "Mass Communication", "Vocational Courses",
      "Veterinary", "Animation", "Agriculture", "Aviation"
    ],
    courses: [
      "B.Tech", "M.Tech", "B.Sc", "M.Sc", "B.A", "M.A",
      "B.Com", "M.Com", "BBA", "MBA", "MBBS", "BDS",
      "LLB", "B.Arch", "B.Pharma", "BCA", "MCA", "B.Ed"
    ],
    specializations: [
      "Computer Science", "Mechanical", "Finance", "AI/ML", "Civil", "Electronics", "Data Science", "Biotechnology",
      "BTech Computer Science", "BTech Mechanical Engineering", "BTech Civil Engineering",
      "BTech Electrical Engineering", "BTech Electronics Engineering", "BTech Information Technology",
      "BTech Chemical Engineering", "MTech Computer Science", "MTech Mechanical Engineering",
      "BBA Finance", "MBA Finance", "MBBS"
    ],
    countries: ["India", "USA", "UK"],
    states: [
      "Uttarakhand", "Maharashtra", "Tamil Nadu", "Karnataka",
      "Uttar Pradesh", "Delhi", "Gujarat", "Rajasthan",
      "Telangana", "West Bengal", "Madhya Pradesh", "Punjab",
      "Kerala", "Haryana", "Odisha", "Bihar"
    ],
    stateDistricts: {
      "Uttarakhand": ["Dehradun", "Haridwar", "Nainital", "Rishikesh", "Haldwani"],
      "Maharashtra": ["Mumbai", "Pune", "Nagpur", "Nashik", "Aurangabad", "Thane"],
      "Tamil Nadu": ["Chennai", "Coimbatore", "Madurai", "Tiruchirappalli", "Salem"],
      "Karnataka": ["Bangalore", "Mysore", "Hubli", "Mangalore", "Belgaum"],
      "Uttar Pradesh": ["Kanpur", "Lucknow", "Agra", "Varanasi", "Allahabad", "Noida"],
      "Delhi": ["New Delhi", "North Delhi", "South Delhi", "East Delhi", "West Delhi"],
      "Gujarat": ["Ahmedabad", "Surat", "Vadodara", "Rajkot", "Gandhinagar"],
      "Rajasthan": ["Jaipur", "Udaipur", "Jodhpur", "Kota", "Bikaner"],
      "Telangana": ["Hyderabad", "Warangal", "Nizamabad", "Karimnagar"],
      "West Bengal": ["Kolkata", "Howrah", "Durgapur", "Asansol", "Siliguri"],
      "Madhya Pradesh": ["Bhopal", "Indore", "Jabalpur", "Gwalior", "Ujjain"],
      "Punjab": ["Chandigarh", "Ludhiana", "Amritsar", "Jalandhar", "Patiala"],
      "Kerala": ["Kochi", "Thiruvananthapuram", "Kozhikode", "Thrissur"],
      "Haryana": ["Gurgaon", "Faridabad", "Panipat", "Ambala", "Hisar"],
      "Odisha": ["Bhubaneswar", "Cuttack", "Rourkela", "Puri"],
      "Bihar": ["Patna", "Gaya", "Bhagalpur", "Muzaffarpur"]
    },
    feePresets: [
      { label: "Under ₹1 Lakh", value: "0-1" },
      { label: "₹1–3 Lakh", value: "1-3" },
      { label: "₹3–5 Lakh", value: "3-5" },
      { label: "Above ₹5 Lakh", value: "5-50" }
    ],
    feesHome: ["Under 1L", "1L – 5L", "5L – 10L", "Above 10L"],
    exams: ["JEE Main", "NEET", "CAT", "CLAT", "GATE", "XAT", "MAT", "CUET", "TNEA"],
    instituteTypes: ["Government", "Private", "Deemed", "Central University", "Public"],
    accreditations: ["NAAC A++", "NAAC A+", "NAAC A", "NBA", "AICTE", "UGC", "NAAC", "ABET"]
  }

  await CollegeFilterConfig.findOneAndUpdate(
    { key: 'college_filters' },
    { $set: filterConfig },
    { upsert: true, new: true }
  )
  console.log('  ✓ CollegeFilterConfig seeded successfully!')
}

const run = async () => {
  try {
    console.log('\n🌱 CollegeLauncher — College Filters Seeder')
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
    await connectDB()
    await seedFilters()
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n')
    process.exit(0)
  } catch (err) {
    console.error('\n❌ Seeder failed:', err.message)
    console.error(err)
    process.exit(1)
  }
}

run()
