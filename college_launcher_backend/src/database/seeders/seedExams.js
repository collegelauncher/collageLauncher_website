require('dotenv').config()
const connectDB = require('../../config/db')
const Exam = require('../models/Exam')

const seedExams = async () => {
  const examsList = [
    {
      name: "JEE Main",
      slug: "jee-main",
      fullName: "Joint Entrance Examination - Main",
      description: "National level engineering entrance exam conducted by NTA for admission to NITs, IIITs, and other GFTIs.",
      category: "engineering",
      conductingBody: "National Testing Agency",
      examLevel: "National",
      frequency: "Biannual",
      applicationFee: "₹1,000",
      eligibility: [
        "Candidates must have passed 10+2 with Physics, Chemistry, and Mathematics.",
        "No age limit for candidates appearing in JEE Main."
      ],
      syllabus: [
        "Physics (Mechanics, Electrodynamics, Optics, Modern Physics)",
        "Chemistry (Physical, Organic, Inorganic)",
        "Mathematics (Algebra, Calculus, Coordinate Geometry)"
      ],
      importantDates: [
        { label: "Session 1 Registration", date: "Jan 10, 2026" },
        { label: "Session 1 Exam Date", date: "Jan 24, 2026" },
        { label: "Session 2 Exam Date", date: "Apr 15, 2026" }
      ],
      website: "https://jeemain.nta.ac.in",
      rating: 4.8,
      reviews: 245
    },
    {
      name: "NEET",
      slug: "neet",
      fullName: "National Eligibility cum Entrance Test",
      description: "Pre-medical entrance exam for students who wish to study undergraduate medical courses (MBBS) and dental courses (BDS) in government or private medical colleges in India.",
      category: "medical",
      conductingBody: "National Testing Agency",
      examLevel: "National",
      frequency: "Annual",
      applicationFee: "₹1,700",
      eligibility: [
        "Minimum age of 17 years at the time of admission.",
        "Must have passed 10+2 with Physics, Chemistry, Biology/Biotechnology, and English."
      ],
      syllabus: [
        "Physics (Mechanics, Thermodynamics, Waves, Modern Physics)",
        "Chemistry (Organic, Inorganic, Physical Chemistry)",
        "Biology (Botany, Zoology, Genetics, Ecology)"
      ],
      importantDates: [
        { label: "Registration Starts", date: "Feb 9, 2026" },
        { label: "Exam Date", date: "May 3, 2026" }
      ],
      website: "https://neet.nta.nic.in",
      rating: 4.7,
      reviews: 198
    },
    {
      name: "CAT",
      slug: "cat",
      fullName: "Common Admission Test",
      description: "Computer-based test held in India for admission to prestigious business administration programs (MBA/PGDM) in Indian Institutes of Management (IIMs) and other top business schools.",
      category: "management",
      conductingBody: "Indian Institutes of Management (IIMs)",
      examLevel: "National",
      frequency: "Annual",
      applicationFee: "₹2,400",
      eligibility: [
        "Bachelor's degree with at least 50% marks or equivalent CGPA.",
        "Candidates appearing in the final year of Bachelor's degree are also eligible."
      ],
      syllabus: [
        "Verbal Ability & Reading Comprehension (VARC)",
        "Data Interpretation & Logical Reasoning (DILR)",
        "Quantitative Ability (QA)"
      ],
      importantDates: [
        { label: "Registration Opens", date: "Aug 2, 2026" },
        { label: "Exam Date", date: "Nov 29, 2026" }
      ],
      website: "https://iimcat.ac.in",
      rating: 4.9,
      reviews: 312
    },
    {
      name: "CLAT",
      slug: "clat",
      fullName: "Common Law Admission Test",
      description: "National level law entrance exam for admission to 22 National Law Universities (NLUs) in India.",
      category: "law",
      conductingBody: "Consortium of National Law Universities",
      examLevel: "National",
      frequency: "Annual",
      applicationFee: "₹4,000",
      eligibility: [
        "Passed 10+2 or equivalent examination with minimum 45% marks.",
        "No upper age limit for UG CLAT."
      ],
      syllabus: [
        "English Language",
        "Current Affairs including General Knowledge",
        "Legal Reasoning",
        "Logical Reasoning",
        "Quantitative Techniques"
      ],
      importantDates: [
        { label: "Registration Starts", date: "Jul 1, 2026" },
        { label: "Exam Date", date: "Dec 6, 2026" }
      ],
      website: "https://consortiumofnlus.ac.in",
      rating: 4.6,
      reviews: 154
    },
    {
      name: "GATE",
      slug: "gate",
      fullName: "Graduate Aptitude Test in Engineering",
      description: "Examination that primarily tests the comprehensive understanding of various undergraduate subjects in engineering and science for admission into postgraduate programs (M.Tech) and PSU recruitment.",
      category: "engineering",
      conductingBody: "IITs & IISc on rotation",
      examLevel: "National",
      frequency: "Annual",
      applicationFee: "₹1,800",
      eligibility: [
        "Candidates in the 3rd year or higher of any undergraduate degree program.",
        "No age limit for GATE exam."
      ],
      syllabus: [
        "General Aptitude (Verbal and Quantitative)",
        "Engineering Mathematics",
        "Subject-Specific Syllabus (e.g. CS, ME, ECE, CE)"
      ],
      importantDates: [
        { label: "Registration Opens", date: "Sep 5, 2026" },
        { label: "Exam Date", date: "Feb 7, 2027" }
      ],
      website: "https://gate.iitkgp.ac.in",
      rating: 4.8,
      reviews: 220
    }
  ]

  for (const examData of examsList) {
    await Exam.findOneAndUpdate(
      { slug: examData.slug },
      { $set: examData },
      { upsert: true, new: true }
    )
  }
  console.log('  ✓ Entrance exams seeded successfully!')
}

const run = async () => {
  try {
    console.log('\n🌱 CollegeLauncher — Entrance Exams Seeder')
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
    await connectDB()
    await seedExams()
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n')
    process.exit(0)
  } catch (err) {
    console.error('\n❌ Seeder failed:', err.message)
    console.error(err)
    process.exit(1)
  }
}

run()
