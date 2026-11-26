export interface MockInternationalCollege {
  id: number;
  slug: string;
  name: string;
  description: string;
  shortDescription: string;
  image: string;
  location: string;
  city: string;
  state: string;
  country: string;
  type: "Private" | "Public";
  founded: number;
  students: number;
  courses: number;
  rating: number;
  ranking: number;
  facilities: string[];
  highlights: string[];
  admissionRequirements: string[];
  applicationDeadline: string;
  tuitionFee: {
    domestic: string;
    international: string;
  };
}

export const MOCK_INTERNATIONAL_COLLEGES: MockInternationalCollege[] = [
  {
    id: 9001,
    slug: "harvard-university",
    name: "Harvard University",
    description: "Harvard University is a private Ivy League research university in Cambridge, Massachusetts, established in 1636. It is one of the most prestigious universities globally.",
    shortDescription: "A world-renowned Ivy League research university in Cambridge, Massachusetts.",
    image: "https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=600&h=400&fit=crop",
    location: "Cambridge, Massachusetts, USA",
    city: "Cambridge",
    state: "Massachusetts",
    country: "USA",
    type: "Private",
    founded: 1636,
    students: 23000,
    courses: 150,
    rating: 4.9,
    ranking: 1,
    facilities: ["State-of-the-art labs", "Harvard Library", "Athletic Facilities", "Historic Campus", "Global Network"],
    highlights: ["Ivy League Member", "Leading Global Research", "90+ Nobel Laureates"],
    admissionRequirements: ["SAT/ACT optional", "TOEFL/IELTS", "Strong GPA & essays"],
    applicationDeadline: "January 1, 2027",
    tuitionFee: { domestic: "$57,200", international: "$57,200" }
  },
  {
    id: 9002,
    slug: "university-of-oxford",
    name: "University of Oxford",
    description: "The University of Oxford is a collegiate research university in Oxford, England. It is the oldest university in the English-speaking world and one of the world's leading academic institutions.",
    shortDescription: "The oldest English-speaking university in the world, offering elite collegiate learning.",
    image: "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=600&h=400&fit=crop",
    location: "Oxford, Oxfordshire, UK",
    city: "Oxford",
    state: "Oxfordshire",
    country: "UK",
    type: "Public",
    founded: 1096,
    students: 26000,
    courses: 120,
    rating: 4.9,
    ranking: 2,
    facilities: ["Bodleian Library", "Historic Colleges", "Modern Science Center", "Punting & Rowing Clubs"],
    highlights: ["Collegiate Tutorial System", "Rich Historical Legacy", "World-leading Humanities & Sciences"],
    admissionRequirements: ["UCAS Application", "IELTS 7.5+", "Admissions Test & Interview"],
    applicationDeadline: "October 15, 2026",
    tuitionFee: { domestic: "£9,250", international: "£38,500" }
  },
  {
    id: 9003,
    slug: "university-of-toronto",
    name: "University of Toronto",
    description: "The University of Toronto is a public research university in Toronto, Ontario, Canada, situated on the grounds that surround Queen's Park. It is known for innovative discoveries and academic breadth.",
    shortDescription: "Canada's top public research university, located in the vibrant city of Toronto.",
    image: "https://images.unsplash.com/photo-1527891751199-7225231a68dd?w=600&h=400&fit=crop",
    location: "Toronto, Ontario, Canada",
    city: "Toronto",
    state: "Ontario",
    country: "Canada",
    type: "Public",
    founded: 1827,
    students: 65000,
    courses: 200,
    rating: 4.8,
    ranking: 21,
    facilities: ["Robarts Library", "Varsity Stadium", "Advanced Computing Hub", "Diverse Student Lounges"],
    highlights: ["Top-ranked in Canada", "Co-op & Internship Programs", "Birthplace of Insulin"],
    admissionRequirements: ["Senior High Transcript", "IELTS 6.5+ or TOEFL", "Personal Profile"],
    applicationDeadline: "January 15, 2027",
    tuitionFee: { domestic: "$6,100 CAD", international: "$58,000 CAD" }
  },
  {
    id: 9004,
    slug: "university-of-melbourne",
    name: "University of Melbourne",
    description: "The University of Melbourne is a public research university located in Melbourne, Australia. Founded in 1853, it is Australia's second oldest university and the highest-ranked.",
    shortDescription: "Australia's leading research university, situated in the cultural capital of Melbourne.",
    image: "https://images.unsplash.com/photo-1498243691581-b145c3f54a91?w=600&h=400&fit=crop",
    location: "Melbourne, Victoria, Australia",
    city: "Melbourne",
    state: "Victoria",
    country: "Australia",
    type: "Public",
    founded: 1853,
    students: 54000,
    courses: 180,
    rating: 4.7,
    ranking: 14,
    facilities: ["Bailieu Library", "Melbourne University Sports", "Cutting-edge Biotech Lab", "Student Union Hub"],
    highlights: ["No. 1 in Australia", "Melbourne Curriculum Model", "Strong Industry Partnerships"],
    admissionRequirements: ["ATAR / Equivalent grades", "IELTS 6.5+", "Course-specific prerequisites"],
    applicationDeadline: "November 30, 2026",
    tuitionFee: { domestic: "$9,000 AUD", international: "$42,000 AUD" }
  },
  {
    id: 9005,
    slug: "stanford-university",
    name: "Stanford University",
    description: "Stanford University is a private research university in Stanford, California, located in Silicon Valley. It is famous for its close relationship with the technology sector and entrepreneurship.",
    shortDescription: "A premier private university in Silicon Valley, driving global entrepreneurship and tech.",
    image: "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=600&h=400&fit=crop",
    location: "Stanford, California, USA",
    city: "Stanford",
    state: "California",
    country: "USA",
    type: "Private",
    founded: 1885,
    students: 17000,
    courses: 140,
    rating: 4.9,
    ranking: 3,
    facilities: ["Stanford Library System", "Stanford Stadium", "Innovation Labs", "Redwood Groves"],
    highlights: ["Silicon Valley Core", "Tech startup launchpad", "Elite entrepreneurial track"],
    admissionRequirements: ["Common Application", "ACT/SAT optional", "IELTS/TOEFL"],
    applicationDeadline: "January 5, 2027",
    tuitionFee: { domestic: "$58,400", international: "$58,400" }
  },
  {
    id: 9006,
    slug: "imperial-college-london",
    name: "Imperial College London",
    description: "Imperial College London is a public research university in London, England, focusing exclusively on science, technology, medicine, and business.",
    shortDescription: "A world-class science, tech, and medicine university in the heart of London.",
    image: "https://images.unsplash.com/photo-1562774053-701939374585?w=600&h=400&fit=crop",
    location: "South Kensington, London, UK",
    city: "London",
    state: "London",
    country: "UK",
    type: "Public",
    founded: 1907,
    students: 20000,
    courses: 95,
    rating: 4.8,
    ranking: 6,
    facilities: ["Central Library", "Innovation Sandbox", "Ethos Sports Center", "London City Access"],
    highlights: ["Focus on STEM & Business", "Top Employability Rank", "World-class Labs"],
    admissionRequirements: ["UCAS Apply", "IELTS 7.0+", "Admissions Test & Interview"],
    applicationDeadline: "January 25, 2027",
    tuitionFee: { domestic: "£9,250", international: "£36,200" }
  }
];
