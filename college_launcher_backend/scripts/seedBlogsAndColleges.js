require('dotenv').config()
const mongoose = require('mongoose')
const connectDB = require('../src/config/db')
const College = require('../src/database/models/College')
const Blog = require('../src/database/models/Blog')
const User = require('../src/database/models/User')

const collegesImages = {
  "graphic-era": {
    logo: "/logo.png",
    bannerImage: "/graphic-era.jpeg"
  },
  "dit-dehradun": {
    logo: "/logo.png",
    bannerImage: "/DIT_Dehradun.webp"
  },
  "uttaranchal-university": {
    logo: "/logo.png",
    bannerImage: "/Uttaranchal_University.png"
  },
  "shivalik-college": {
    logo: "/logo.png",
    bannerImage: "/Shivalik_College.jpg"
  },
  "tula-college": {
    logo: "/logo.png",
    bannerImage: "/Tula_Institute.webp"
  },
  "jbit-college": {
    logo: "/logo.png",
    bannerImage: "/JBIT_College.jpeg"
  }
}

const blogsData = [
  {
    title: "Top 10 Engineering Colleges in India 2026 - NIRF Rankings",
    slug: "top-engineering-colleges-2026",
    excerpt: "Discover the best engineering colleges based on NIRF rankings, placements, industry connections, and faculty quality.",
    content: `## Introduction
Choosing the right engineering college is one of the most important decisions in a student's life. With over 3,500 engineering colleges in India, it can be overwhelming to find the best fit for your career goals.

## Top Engineering Colleges in India
Based on NIRF Rankings 2026, here are the top engineering colleges in India:

### 1. IIT Madras
- **NIRF Rank**: #1
- **Location**: Chennai, Tamil Nadu
- **Placements**: 100% with average package of Rs. 18 LPA
- **Top Recruiters**: Google, Microsoft, Amazon, Apple

### 2. IIT Delhi
- **NIRF Rank**: #2
- **Location**: New Delhi
- **Placements**: 99%+ with average package of Rs. 17.5 LPA
- **Top Recruiters**: Goldman Sachs, Adobe, Flipkart

### 3. IIT Bombay
- **NIRF Rank**: #3
- **Location**: Mumbai, Maharashtra
- **Placements**: 100% with average package of Rs. 16.5 LPA
- **Top Recruiters**: Tata, Reliance, BCG

## How to Choose?
Consider these factors:
1. **Placement Record**: Check the placement statistics
2. **Infrastructure**: Look for well-equipped labs
3. **Faculty**: Check the faculty-to-student ratio
4. **Location**: Consider the campus location
5. **Fees**: Compare the fee structure

## Conclusion
These top engineering colleges offer excellent placement opportunities and quality education. Choose the one that best fits your interests and career goals.`,
    featuredImage: "https://images.unsplash.com/photo-1562774053-701939374585?w=800&h=450&fit=crop",
    category: "Engineering",
    tags: ["Engineering", "IIT", "NIRF", "Rankings"],
    status: "published",
    publishedAt: new Date('2026-04-05'),
    views: 120
  },
  {
    title: "Career Options After 12th: Complete Guide for Science, Commerce & Arts",
    slug: "career-options-after-12th",
    excerpt: "Confused about your career path after 12th? Here are the best career options based on your stream and interests.",
    content: `## Introduction
The decision you make after class 12th can shape your entire career. This guide explores the best career options for Science, Commerce, and Arts students.

## For Science Students
### PCM (Physics, Chemistry, Mathematics)
- Engineering (B.Tech/B.E.)
- Architecture
- Merchant Navy
- Data Science
- Pilot Training

### PCB (Physics, Chemistry, Biology)
- MBBS/BDS
- Nursing
- Pharmacy
- Biotechnology
- Medical Research

## For Commerce Students
- Chartered Accountancy (CA)
- Company Secretary (CS)
- MBA/Finance
- Digital Marketing
- Banking & Insurance

## For Arts Students
- Law (LLB)
- Journalism & Mass Communication
- Psychology
- Social Work
- Civil Services

## How to Choose?
1. **Interest**: Follow what you love
2. **Skills**: Identify your strengths
3. **Market Demand**: Check job availability
4. **Salary**: Consider growth potential

## Conclusion
Your career path should align with your interests and skills. Take your time to research and choose wisely.`,
    featuredImage: "https://images.unsplash.com/photo-1523050854058-8df2095f0d38?w=800&h=450&fit=crop",
    category: "Career Guidance",
    tags: ["Career", "12th", "Science", "Commerce", "Arts"],
    status: "published",
    publishedAt: new Date('2026-04-03'),
    views: 250
  },
  {
    title: "GATE 2026: Colleges Accepting GATE Score for MTech Admissions",
    slug: "gate-colleges-cutoff",
    excerpt: "Complete list of IITs, NITs, and other premier institutes accepting GATE score for M.Tech admissions.",
    content: `## GATE Score Accepting Colleges
A valid GATE score opens doors to prestigious M.Tech programs across India. Here's a comprehensive list:

### IITs (Indian Institutes of Technology)
- IIT Bombay: CS, EE, Mechanical
- IIT Delhi: CS, EE, Civil
- IIT Madras: CS, ME, Aerospace

### NITs (National Institutes of Technology)
- NIT Trichy
- NIT Warangal
- NIT Surathkal

## Eligibility Criteria
- Minimum 60% in B.Tech
- Valid GATE score (valid for 3 years)

## Conclusion
A good GATE score can help you secure admission in top M.Tech programs with scholarships.`,
    featuredImage: "https://images.unsplash.com/photo-1509062522246-3755977927d7?w=800&h=450&fit=crop",
    category: "Admissions",
    tags: ["GATE", "MTech", "IIT", "NIT"],
    status: "published",
    publishedAt: new Date('2026-04-01'),
    views: 88
  },
  {
    title: "NEET 2026 Expected Cutoff: Category-wise College Predictor",
    slug: "neet-cutoff-2026",
    excerpt: "Check expected NEET cutoff scores and predict your chances of getting into top medical colleges.",
    content: `## NEET 2026 Cutoff Analysis
The NEET cutoff varies category-wise. Here are the expected cutoff scores:

### General Category
- All India Quota: 720-164
- 15% AIQ: 720-164

### OBC Category
- All India Quota: 163-129

## Top Medical Colleges
### AIIMS (All India Institute of Medical Sciences)
- AIIMS Delhi: 100-2000 (UR)
- AIIMS Jodhpur: 2000-5000

## Conclusion
Start your preparation early and aim for a high score to secure admission in top medical colleges.`,
    featuredImage: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=800&h=450&fit=crop",
    category: "Medical",
    tags: ["NEET", "Medical", "MBBS", "AIIMS"],
    status: "published",
    publishedAt: new Date('2026-03-28'),
    views: 145
  },
  {
    title: "Top MBA Colleges in India with Highest Placement Packages 2026",
    slug: "mba-colleges-iim-packages",
    excerpt: "Explore IIMs and other top B-schools with highest average placement packages and top recruiters.",
    content: `## Top MBA Colleges in India
India's top B-schools have recorded excellent placements in 2026. Here's a detailed analysis:

### IIM Ahmedabad
- **Average Package**: Rs. 28 LPA
- **Highest Package**: Rs. 1.25 Crore
- **Top Recruiters**: McKinsey, BCG, Goldman Sachs

### IIM Bangalore
- **Average Package**: Rs. 26 LPA
- **Highest Package**: Rs. 1.1 Crore

## Conclusion
An MBA from top B-schools offers excellent ROI with high placement packages.`,
    featuredImage: "https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=800&h=450&fit=crop",
    category: "Management",
    tags: ["MBA", "IIM", "Placements", "Management"],
    status: "published",
    publishedAt: new Date('2026-03-25'),
    views: 320
  },
  {
    title: "JEE Advanced 2026: Last Month Preparation Strategy",
    slug: "jee-advanced-strategy",
    excerpt: "Expert tips and strategy for last month preparation to crack JEE Advanced and get into top IITs.",
    content: `## JEE Advanced 2026 Strategy
With just one month left, here's your preparation strategy:

### Last Month Revision Plan
#### Week 1-2: Focus on Weak Topics
- Identify your weak areas
- Practice topic-wise questions
- Revise formulas daily

#### Week 3: Mock Tests
- Take 2-3 full mock tests weekly
- Analyze mistakes

#### Week 4: Final Revision
- Revise high-weightage topics
- Avoid new topics

## Conclusion
Consistency and smart preparation are the keys to cracking JEE Advanced.`,
    featuredImage: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&h=450&fit=crop",
    category: "Exams",
    tags: ["JEE", "IIT", "Engineering", "Entrance"],
    status: "published",
    publishedAt: new Date('2026-03-20'),
    views: 190
  }
]

const seed = async () => {
  try {
    await connectDB()
    console.log('Connected to DB for seeding images and blogs...')

    // 1. Update Colleges images
    for (const [slug, images] of Object.entries(collegesImages)) {
      const result = await College.findOneAndUpdate(
        { slug: slug },
        { $set: { logo: images.logo, bannerImage: images.bannerImage } },
        { new: true }
      )
      if (result) {
        console.log(`Updated images for college: ${result.name} (${slug})`)
      } else {
        console.log(`College not found for slug: ${slug}`)
      }
    }

    // 2. Find a super admin to assign as author of blogs
    let admin = await User.findOne({ role: 'super_admin' })
    if (!admin) {
      admin = await User.findOne()
    }
    const authorId = admin ? admin._id : new mongoose.Types.ObjectId()
    console.log(`Using user ID ${authorId} as blog author.`)

    // 3. Clear existing blogs (to avoid duplicates)
    await Blog.deleteMany({ isDeleted: false })
    console.log('Cleared existing non-deleted blogs.')

    // 4. Seed Blogs
    for (const blog of blogsData) {
      await Blog.create({
        ...blog,
        author: authorId
      })
      console.log(`Seeded blog: ${blog.title}`)
    }

    console.log('Seeding completed successfully!')
    process.exit(0)
  } catch (err) {
    console.error('Seeding failed:', err)
    process.exit(1)
  }
}

seed()
