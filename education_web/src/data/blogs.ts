export interface Blog {
  id: number;
  slug: string;
  title: string;
  excerpt: string;
  description: string;
  content: string;
  image: string;
  category: string;
  date: string;
  readTime: string;
  featured?: boolean;
  author: {
    name: string;
    image: string;
    role: string;
    avatar?: string;
  };
  tags: string[];
}

export const blogs: Blog[] = [
  {
    id: 1,
    slug: "top-engineering-colleges-2024",
    title: "Top 10 Engineering Colleges in India 2024 - NIRF Rankings",
    excerpt: "Discover the best engineering colleges based on NIRF rankings, placements, industry connections, and faculty quality.",
    description: "Discover the best engineering colleges based on NIRF rankings, placements, industry connections, and faculty quality.",
    content: `
## Introduction

Choosing the right engineering college is one of the most important decisions in a student's life. With over 3,500 engineering colleges in India, it can be overwhelming to find the best fit for your career goals.

## Top Engineering Colleges in India

Based on NIRF Rankings 2024, here are the top 10 engineering colleges in India:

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

### 4. IIT Kharagpur
- **NIRF Rank**: #4
- **Location**: Kharagpur, West Bengal
- **Placements**: 98%+ with average package of Rs. 15 LPA
- **Top Recruiters**: Intel, Samsung, TCS

### 5. IIT Kanpur
- **NIRF Rank**: #5
- **Location**: Kanpur, Uttar Pradesh
- **Placements**: 97%+ with average package of Rs. 14.5 LPA

## How to Choose?

Consider these factors:
1. **Placement Record**: Check the placement statistics
2. **Infrastructure**: Look for well-equipped labs
3. **Faculty**: Check the faculty-to-student ratio
4. **Location**: Consider the campus location
5. **Fees**: Compare the fee structure

## Conclusion

These top engineering colleges offer excellent placement opportunities and quality education. Choose the one that best fits your interests and career goals.
    `,
    image: "https://images.unsplash.com/photo-1562774053-701939374585?w=800&h=450&fit=crop",
    category: "Engineering",
    date: "April 5, 2024",
    readTime: "8 min read",
    featured: false,
    author: {
      name: "Dr. Rajesh Sharma",
      image: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop",
      role: "Education Consultant",
      avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop"
    },
    tags: ["Engineering", "IIT", "NIRF", "Rankings"]
  },
  {
    id: 2,
    slug: "career-options-after-12th",
    title: "Career Options After 12th: Complete Guide for Science, Commerce & Arts",
    excerpt: "Confused about your career path after 12th? Here are the best career options based on your stream and interests.",
    description: "Confused about your career path after 12th? Here are the best career options based on your stream and interests.",
    content: `
## Introduction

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

Your career path should align with your interests and skills. Take your time to research and choose wisely.
    `,
    image: "https://images.unsplash.com/photo-1523050854058-8df2095f0d38?w=800&h=450&fit=crop",
    category: "Career Guidance",
    date: "April 3, 2024",
    readTime: "12 min read",
    featured: false,
    author: {
      name: "Priya Patel",
      image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop",
      role: "Career Counselor",
      avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop"
    },
     tags: ["Career", "12th", "Science", "Commerce", "Arts"]
   },
  {
    id: 3,
    slug: "gate-colleges-cutoff",
    title: "GATE 2024: Colleges Accepting GATE Score for MTech Admissions",
    excerpt: "Complete list of IITs, NITs, and other premier institutes accepting GATE score for M.Tech admissions.",
    description: "Complete list of IITs, NITs, and other premier institutes accepting GATE score for M.Tech admissions.",
    content: `
## GATE Score Accepting Colleges

A valid GATE score opens doors to prestigious M.Tech programs across India. Here's a comprehensive list:

### IITs (Indian Institutes of Technology)
- IIT Bombay: CS, EE, Mechanical
- IIT Delhi: CS, EE, Civil
- IIT Madras: CS, ME, Aerospace
- IIT Kharagpur: All branches
- IIT Kanpur: CS, EE, Mechanical

### NITs (National Institutes of Technology)
- NIT Trichy
- NIT Warangal
- NIT Surathkal
- NIT Rourkela
- NIT Calicut

### Other Premier Institutes
- BITS Pilani
- IIIT Hyderabad
- VIT University
- SRM University

## Eligibility Criteria
- Minimum 60% in B.Tech
- Valid GATE score (valid for 3 years)

## Application Process
1. Register on GATE portal
2. Fill application form
3. Upload documents
4. Pay application fee
5. Download admit card

## Conclusion
A good GATE score can help you secure admission in top M.Tech programs with scholarships.
    `,
    image: "https://images.unsplash.com/photo-1509062522246-3755977927d7?w=800&h=450&fit=crop",
    category: "Admissions",
    date: "April 1, 2024",
    readTime: "6 min read",
    featured: false,
    author: {
      name: "Amit Kumar",
      image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop",
      role: "Technical Writer",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop"
    },
    tags: ["GATE", "MTech", "IIT", "NIT"]
  },
  {
    id: 4,
    slug: "neet-cutoff-2024",
    title: "NEET 2024 Expected Cutoff: Category-wise College Predictor",
    excerpt: "Check expected NEET cutoff scores and predict your chances of getting into top medical colleges.",
    description: "Check expected NEET cutoff scores and predict your chances of getting into top medical colleges.",
    content: `
## NEET 2024 Cutoff Analysis

The NEET cutoff varies category-wise. Here are the expected cutoff scores:

### General Category
- All India Quota: 720-164
- 15% AIQ: 720-164

### OBC Category
- All India Quota: 163-129
- 15% AIQ: 163-129

### SC Category
- All India Quota: 128-107
- 15% AIQ: 128-107

### ST Category
- All India Quota: 108-107
- 15% AIQ: 108-107

## Top Medical Colleges

### AIIMS (All India Institute of Medical Sciences)
- AIIMS Delhi: 100-2000 (UR)
- AIIMS Jodhpur: 2000-5000
- AIIMS Rishikesh: 5000-8000

### Deemed Universities
- Harvard University
- SRM Medical College
- Amrita Vishwavidyapeeth

## How to Predict?

Use our College Predictor tool to check your chances:
1. Enter your NEET score
2. Select your category
3. Get list of eligible colleges

## Conclusion

Start your preparation early and aim for a high score to secure admission in top medical colleges.
    `,
    image: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=800&h=450&fit=crop",
    category: "Medical",
    date: "March 28, 2024",
    readTime: "7 min read",
    featured: false,
    author: {
      name: "Dr. Anjali Sharma",
      image: "https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=100&h=100&fit=crop",
      role: "Medical Expert",
      avatar: "https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=100&h=100&fit=crop"
    },
     tags: ["NEET", "Medical", "MBBS", "AIIMS"]
   },
  {
    id: 5,
    slug: "mba-colleges-iim-packages",
    title: "Top MBA Colleges in India with Highest Placement Packages 2024",
    excerpt: "Explore IIMs and other top B-schools with highest average placement packages and top recruiters.",
    description: "Explore IIMs and other top B-schools with highest average placement packages and top recruiters.",
    content: `
## Top MBA Colleges in India

India's top B-schools have recorded excellent placements in 2024. Here's a detailed analysis:

### IIM Ahmedabad
- **Average Package**: Rs. 28 LPA
- **Highest Package**: Rs. 1.25 Crore
- **Top Recruiters**: McKinsey, BCG, Goldman Sachs

### IIM Bangalore
- **Average Package**: Rs. 26 LPA
- **Highest Package**: Rs. 1.1 Crore
- **Top Recruiters**: Google, Amazon, Flipkart

### IIM Calcutta
- **Average Package**: Rs. 25 LPA
- **Highest Package**: Rs. 95 Lakh
- **Top Recruiters**: JP Morgan, Citi, American Express

### Other Top B-Schools
- ISB Hyderabad: Rs. 23 LPA
- XLRI Jamshedpur: Rs. 22 LPA
- SP Jain Mumbai: Rs. 24 LPA

## Sector-wise Packages
- Consulting: Rs. 25-35 LPA
- Finance: Rs. 20-30 LPA
- Marketing: Rs. 15-22 LPA
- Operations: Rs. 14-18 LPA

## Conclusion

An MBA from top B-schools offers excellent ROI with high placement packages.
    `,
    image: "https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=800&h=450&fit=crop",
    category: "Management",
    date: "March 25, 2024",
    readTime: "9 min read",
    featured: false,
    author: {
      name: "Sanjay Mehta",
      image: "https://images.unsplash.com/photo-1506794778202-84589b8fe4ff?w=100&h=100&fit=crop",
      role: "MBA Expert",
      avatar: "https://images.unsplash.com/photo-1506794778202-84589b8fe4ff?w=100&h=100&fit=crop"
    },
     tags: ["MBA", "IIM", "Placements", "Management"]
   },
  {
    id: 6,
    slug: "jee-advanced-strategy",
    title: "JEE Advanced 2024: Last Month Preparation Strategy",
    excerpt: "Expert tips and strategy for last month preparation to crack JEE Advanced and get into top IITs.",
    description: "Expert tips and strategy for last month preparation to crack JEE Advanced and get into top IITs.",
    content: `
## JEE Advanced 2024 Strategy

With just one month left, here's your preparation strategy:

### Last Month Revision Plan

#### Week 1-2: Focus on Weak Topics
- Identify your weak areas
- Practice topic-wise questions
- Revise formulas daily

#### Week 3: Mock Tests
- Take 2-3 full mock tests weekly
- Analyze mistakes
- Time management

#### Week 4: Final Revision
- Revise high-weightage topics
- Avoid new topics
- Stay calm and focused

### Important Topics

#### Physics
- Mechanics: 25%
- Electrodynamics: 20%
- Modern Physics: 15%
- Optics: 10%

#### Chemistry
- Organic Chemistry: 30%
- Physical Chemistry: 25%
- Inorganic Chemistry: 20%

#### Mathematics
- Calculus: 25%
- Algebra: 20%
- Coordinate Geometry: 15%

## Tips for Exam Day
1. Read questions carefully
2. Start with easy questions
3. Manage time wisely
4. Stay calm

## Conclusion

Consistency and smart preparation are the keys to cracking JEE Advanced.
    `,
    image: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&h=450&fit=crop",
    category: "Exams",
    date: "March 20, 2024",
    readTime: "10 min read",
    featured: false,
    author: {
      name: "Vikram Singh",
      image: "https://images.unsplash.com/photo-1500648767791-00bcc4d0d5f6?w=100&h=100&fit=crop",
      role: "IIT Mentor",
      avatar: "https://images.unsplash.com/photo-1500648767791-00bcc4d0d5f6?w=100&h=100&fit=crop"
    },
     tags: ["JEE", "IIT", "Engineering", "Entrance"]
   }
];

export function getBlogBySlug(slug: string) {
  return blogs.find((blog) => blog.slug === slug);
}

export function getRelatedBlogs(slug: string, limit: number = 3) {
  const currentBlog = getBlogBySlug(slug);
  if (!currentBlog) return [];
  
  return blogs
    .filter((blog) => blog.slug !== slug && blog.category === currentBlog.category)
    .slice(0, limit);
}