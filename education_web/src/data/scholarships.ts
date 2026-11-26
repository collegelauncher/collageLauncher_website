export interface FAQ {
  q: string;
  a: string;
}

export interface Scholarship {
  id: string;
  name: string;
  provider: string;
  amount: string; // Benefits summary
  studyLevel: ("ug" | "pg" | "phd")[];
  minMarks: number; // minimum % required
  maxIncome: number; // maximum family income allowed (in Lakhs per annum, 99 = no bar)
  categories: ("general" | "obc" | "sc/st" | "female" | "minority" | "all")[];
  eligibilityDesc: string;
  deadline: string;
  badgeColor: string;
  country: string;
  type: "Government" | "Private" | "International";
  fundingType: "Fully Funded" | "Partially Funded";
  focusType: "Merit Based" | "Need Based";
  gender: "Female" | "All";
  state: string; // "All" or a specific state
  description: string;
  officialWebsite: string;
  applicationStatus: "Open" | "Closed";
  requiredDocuments: string[];
  selectionProcess: string;
  faqs: FAQ[];
}

export const SCHOLARSHIPS_DATA: Scholarship[] = [
  // ==========================================
  // 1. NATIONAL & CENTRAL GOVERNMENT SCHEMES
  // ==========================================
  {
    id: "post_matric_nsp",
    name: "NSP Post Matric Scholarship Scheme for Minorities",
    provider: "Ministry of Minority Affairs, Government of India",
    amount: "Up to ₹50,000 per year + Admission & Tuition Fee",
    studyLevel: ["ug", "pg", "phd"],
    minMarks: 50,
    maxIncome: 2.5,
    categories: ["minority"],
    eligibilityDesc: "Students from notified minority communities (Muslims, Christians, Sikhs, Buddhists, Jains, Parsis) with 50%+ marks and family income under ₹2.5L.",
    deadline: "October 31, 2026",
    badgeColor: "bg-emerald-100 text-emerald-800 border-emerald-200",
    country: "India",
    type: "Government",
    fundingType: "Partially Funded",
    focusType: "Need Based",
    gender: "All",
    state: "All",
    description: "Central scheme providing financial assistance to meritorious students from minority communities to pursue higher education from class 11 to PhD in government or recognized private institutions.",
    officialWebsite: "https://scholarships.gov.in",
    applicationStatus: "Open",
    requiredDocuments: [
      "Aadhaar Card copy linked with bank account",
      "Self-declaration / Minority Community Certificate",
      "Income Certificate issued by competent revenue authority",
      "Fee receipt of current academic year",
      "Previous qualifying examination marksheet",
      "Bank Account details / Passbook copy"
    ],
    selectionProcess: "Verification at institution level, followed by District & State Nodal Officer approval through National Scholarship Portal (NSP).",
    faqs: [
      { q: "Who can apply for this scheme?", a: "Students belonging to Muslim, Christian, Sikh, Buddhist, Jain, or Parsi communities studying in UG, PG, or PhD level with 50%+ marks." },
      { q: "What is the maximum income limit?", a: "Annual family income from all sources must not exceed ₹2.5 Lakhs per annum." }
    ]
  },
  {
    id: "central_sector",
    name: "Central Sector Scheme of Scholarship for College and University Students",
    provider: "Department of Higher Education, Ministry of Education, Govt of India",
    amount: "₹12,000/year (UG) and ₹20,000/year (PG)",
    studyLevel: ["ug", "pg"],
    minMarks: 80,
    maxIncome: 4.5,
    categories: ["all"],
    eligibilityDesc: "Meritorious board toppers (above 80th percentile in Class 12) with annual family income under ₹4.5 Lakhs.",
    deadline: "October 31, 2026",
    badgeColor: "bg-indigo-100 text-indigo-800 border-indigo-200",
    country: "India",
    type: "Government",
    fundingType: "Partially Funded",
    focusType: "Merit Based",
    gender: "All",
    state: "All",
    description: "Centrally funded merit scheme supporting students who secured above the 80th percentile in 10+2 examinations pursuing regular undergraduate and postgraduate courses.",
    officialWebsite: "https://scholarships.gov.in",
    applicationStatus: "Open",
    requiredDocuments: [
      "Senior Secondary (Class 12) Marksheet showing 80th+ percentile",
      "Family Income Certificate issued by competent authority",
      "Aadhaar Card",
      "Caste Certificate (if applying under SC/ST/OBC quota)",
      "College Admission Letter & Tuition Fee Receipt"
    ],
    selectionProcess: "State-wise board merit lists compiled automatically via CBSE, CISCE, and State Education Boards on NSP.",
    faqs: [
      { q: "Can I renew this scholarship every year?", a: "Yes, you can renew it up to 5 years provided you secure at least 50% marks in semester exams and 75% attendance." },
      { q: "Are professional courses like B.Tech covered?", a: "Yes, engineering, medicine, and management degree programs are eligible." }
    ]
  },
  {
    id: "pragati_girls",
    name: "AICTE Pragati Scholarship for Girl Students",
    provider: "All India Council for Technical Education (AICTE)",
    amount: "₹50,000 per year for entire course duration",
    studyLevel: ["ug"],
    minMarks: 60,
    maxIncome: 8.0,
    categories: ["female"],
    eligibilityDesc: "Girl students admitted to AICTE approved technical degree courses with family income under ₹8 Lakhs.",
    deadline: "November 30, 2026",
    badgeColor: "bg-pink-100 text-pink-800 border-pink-200",
    country: "India",
    type: "Government",
    fundingType: "Partially Funded",
    focusType: "Merit Based",
    gender: "Female",
    state: "All",
    description: "An initiative by the Ministry of Education implemented by AICTE to empower young women pursuing technical engineering, technology, architecture, and pharmacy degrees.",
    officialWebsite: "https://www.aicte-india.org",
    applicationStatus: "Open",
    requiredDocuments: [
      "Class 10 and Class 12 Marksheets",
      "Annual Family Income Certificate (below ₹8L)",
      "Tuition Fee Receipt",
      "Bonafide certificate from AICTE-approved college Principal",
      "Aadhaar Card and active bank account"
    ],
    selectionProcess: "State-wise merit lists prepared based on qualifying board examination marks in science and technical entrance tests.",
    faqs: [
      { q: "Can two daughters from the same family apply?", a: "Yes, a maximum of two daughters per family can receive this scholarship." },
      { q: "What expenses can this scholarship be used for?", a: "It covers college tuition, purchase of computers, stationery, books, and competitive exam fees." }
    ]
  },
  {
    id: "inspire_she",
    name: "INSPIRE Scholarship for Higher Education (SHE)",
    provider: "Department of Science & Technology (DST), Govt of India",
    amount: "₹80,000 per year (₹60,000 stipend + ₹20,000 research grant)",
    studyLevel: ["ug", "pg"],
    minMarks: 85,
    maxIncome: 99.0,
    categories: ["all"],
    eligibilityDesc: "Top 1% Class 12 scorers or JEE/NEET top 10,000 rankers pursuing Natural & Basic Sciences (B.Sc, BS, Int. M.Sc).",
    deadline: "December 15, 2026",
    badgeColor: "bg-cyan-100 text-cyan-800 border-cyan-200",
    country: "India",
    type: "Government",
    fundingType: "Partially Funded",
    focusType: "Merit Based",
    gender: "All",
    state: "All",
    description: "Flagship DST program designed to attract young talent to basic and natural science research (Physics, Chemistry, Maths, Biology, Geology) with annual stipend and summer research grants.",
    officialWebsite: "https://online-inspire.gov.in",
    applicationStatus: "Open",
    requiredDocuments: [
      "Class 12 Marksheet with top 1% advisory note from Board",
      "Class 10 Certificate as proof of age",
      "Endorsement Certificate signed by College Principal / Dean",
      "Competitive entrance exam scorecard (JEE/NEET/KVPY) if applicable"
    ],
    selectionProcess: "Strictly academic merit based on top 1% cutoff marks of the respective central or state higher secondary examination board.",
    faqs: [
      { q: "Are engineering courses covered?", a: "No, professional applied degrees (B.Tech, MBBS) are not covered. It is exclusively for basic and natural sciences." }
    ]
  },
  {
    id: "pmss_welfare",
    name: "Prime Minister's Scholarship Scheme (PMSS)",
    provider: "Welfare and Rehabilitation Board, Ministry of Home Affairs",
    amount: "₹36,000/year for girls, ₹30,000/year for boys",
    studyLevel: ["ug"],
    minMarks: 60,
    maxIncome: 99.0,
    categories: ["all"],
    eligibilityDesc: "Dependent wards and widows of Central Armed Police Forces (CRPF, BSF, CISF, ITBP, SSB), Assam Rifles, and State Police personnel.",
    deadline: "October 31, 2026",
    badgeColor: "bg-slate-100 text-slate-800 border-slate-200",
    country: "India",
    type: "Government",
    fundingType: "Partially Funded",
    focusType: "Merit Based",
    gender: "All",
    state: "All",
    description: "Encourages higher technical and professional education (B.Tech, MBBS, BBA, BCA, B.Pharm) for wards and widows of personnel who served in CAPFs and state police forces.",
    officialWebsite: "https://www.desw.gov.in",
    applicationStatus: "Open",
    requiredDocuments: [
      "Discharge Book / Service Certificate / Martyrdom Certificate of parent",
      "Bonafide certificate from professional college",
      "Class 12 Marksheet (min 60%)",
      "Aadhaar Card and Bank Account details"
    ],
    selectionProcess: "Prioritized into Category 1 through 7 based on operational casualties, disability, and gallantry awards of parents.",
    faqs: [
      { q: "Is it applicable for diploma courses?", a: "No, it is exclusively available for first-year admissions in regular degree programs." }
    ]
  },

  // ==========================================
  // 2. PREMIER CORPORATE & PHILANTHROPIC FOUNDATIONS (INDIA)
  // ==========================================
  {
    id: "reliance_foundation_ug",
    name: "Reliance Foundation Undergraduate Scholarships",
    provider: "Reliance Foundation",
    amount: "Up to ₹2,00,000 for full course duration",
    studyLevel: ["ug"],
    minMarks: 60,
    maxIncome: 15.0,
    categories: ["all"],
    eligibilityDesc: "First-year undergraduate students in any stream with minimum 60% in Class 12 and family income up to ₹15 Lakhs (preference under ₹2.5L).",
    deadline: "October 15, 2026",
    badgeColor: "bg-red-100 text-red-800 border-red-200",
    country: "India",
    type: "Private",
    fundingType: "Partially Funded",
    focusType: "Merit Based",
    gender: "All",
    state: "All",
    description: "One of India's largest private scholarship initiatives, awarding 5,000 scholarships annually across arts, science, commerce, and engineering to nurture future leaders and changemakers.",
    officialWebsite: "https://www.reliancefoundation.org",
    applicationStatus: "Open",
    requiredDocuments: [
      "Class 12 Marksheet copy",
      "Bonafide student enrollment certificate",
      "Family Income proof (ITR / Income Certificate)",
      "Aadhaar Card copy",
      "Two reference contact details"
    ],
    selectionProcess: "Online application screening followed by an online aptitude test evaluating logical reasoning, verbal ability, and numerical skills.",
    faqs: [
      { q: "Is there an aptitude test?", a: "Yes, all eligible applicants take a 60-minute online multiple-choice aptitude assessment." },
      { q: "What streams are eligible?", a: "All regular, full-time undergraduate courses across Arts, Commerce, Science, and Engineering are eligible." }
    ]
  },
  {
    id: "hdfc_badhte_kadam",
    name: "HDFC Bank Parivartan's ECSS / Badhte Kadam",
    provider: "HDFC Bank CSR Parivartan",
    amount: "Up to ₹75,000 per year",
    studyLevel: ["ug", "pg"],
    minMarks: 55,
    maxIncome: 2.5,
    categories: ["all"],
    eligibilityDesc: "Students facing financial crisis or personal loss with 55%+ marks and family income under ₹2.5 Lakhs.",
    deadline: "November 15, 2026",
    badgeColor: "bg-blue-100 text-blue-800 border-blue-200",
    country: "India",
    type: "Private",
    fundingType: "Partially Funded",
    focusType: "Need Based",
    gender: "All",
    state: "All",
    description: "Supports meritorious students from underprivileged backgrounds, single-parent households, or families undergoing crisis to prevent school and college dropouts.",
    officialWebsite: "https://www.hdfcbank.com",
    applicationStatus: "Open",
    requiredDocuments: [
      "Previous class academic marksheet (min 55%)",
      "Government-issued identity proof (Aadhaar / Voter ID)",
      "Income proof (Ration Card / Salary Slip / Tehsildar Certificate)",
      "Admission proof (College ID / Fee Receipt)",
      "Proof of family crisis (if applicable)"
    ],
    selectionProcess: "Multi-stage screening based on economic need, followed by telephonic verification and panel interview.",
    faqs: [
      { q: "Can diploma students apply?", a: "Yes, both general degree, professional degree, and polytechnic diploma students can apply." }
    ]
  },
  {
    id: "tata_trusts_higher_edu",
    name: "Tata Trusts Means & Merit Education Grant",
    provider: "Tata Trusts (Sir Ratan Tata & Sir Dorabji Tata Trust)",
    amount: "30% to 80% Tuition Fee Grant",
    studyLevel: ["ug", "pg"],
    minMarks: 65,
    maxIncome: 5.0,
    categories: ["all"],
    eligibilityDesc: "Undergraduate and postgraduate students in India with consistent academic excellence and family income under ₹5 Lakhs.",
    deadline: "December 15, 2026",
    badgeColor: "bg-sky-100 text-sky-800 border-sky-200",
    country: "India",
    type: "Private",
    fundingType: "Partially Funded",
    focusType: "Need Based",
    gender: "All",
    state: "All",
    description: "Philanthropic financial grant from Tata Trusts providing direct tuition fee support for students enrolled in accredited Indian colleges, with high priority for engineering and medicine.",
    officialWebsite: "https://www.tatatrusts.org",
    applicationStatus: "Open",
    requiredDocuments: [
      "Official college fee breakdown structure",
      "Income certificate or IT returns of parents",
      "All semester marksheets",
      "Statement of purpose / justification essay"
    ],
    selectionProcess: "Desk review of application, financial need assessment, and direct sanction by the Tata Trusts board.",
    faqs: [
      { q: "Is the grant paid to the college or student?", a: "Tuition fee grants are directly disbursed by cheque or electronic transfer to the educational institution." }
    ]
  },
  {
    id: "kotak_kanya",
    name: "Kotak Kanya Scholarship for Girl Students",
    provider: "Kotak Education Foundation",
    amount: "₹1,50,000 per year until completion of professional degree",
    studyLevel: ["ug"],
    minMarks: 85,
    maxIncome: 6.0,
    categories: ["female"],
    eligibilityDesc: "Meritorious girl students admitted to first year of professional graduation (Engineering, MBBS, Architecture, Design, Integrated Law) with 85%+ in Class 12.",
    deadline: "September 30, 2026",
    badgeColor: "bg-purple-100 text-purple-800 border-purple-200",
    country: "India",
    type: "Private",
    fundingType: "Partially Funded",
    focusType: "Merit Based",
    gender: "Female",
    state: "All",
    description: "Prestigious CSR scholarship empowering ambitious girl students to pursue top-tier professional professional graduation programs without financial debt.",
    officialWebsite: "https://kotakeducation.org",
    applicationStatus: "Open",
    requiredDocuments: [
      "Class 10 and Class 12 Marksheets (85%+)",
      "NEET / JEE / CLAT entrance exam scorecard",
      "College Admission Letter and Fee Receipt",
      "Annual Family Income Certificate (below ₹6L)",
      "Bank Account details"
    ],
    selectionProcess: "Shortlisting on marks, followed by comprehensive video interview and background verification by Kotak Foundation.",
    faqs: [
      { q: "Is the scholarship renewed every year?", a: "Yes, up to 4 or 5 years until degree completion, provided an aggregate score of 60%+ is maintained." }
    ]
  },

  // ==========================================
  // 3. TOP STATE GOVERNMENT SCHEMES
  // ==========================================
  {
    id: "up_post_matric",
    name: "UP Post Matric Scholarship Scheme",
    provider: "Social Welfare Department, Government of Uttar Pradesh",
    amount: "Full Fee Reimbursement + ₹10,000 to ₹30,000 Maintenance Allowance",
    studyLevel: ["ug", "pg", "phd"],
    minMarks: 50,
    maxIncome: 2.5,
    categories: ["all"],
    eligibilityDesc: "Students domiciled in Uttar Pradesh enrolled in recognized colleges with family income under ₹2.5L (₹2.0L for General).",
    deadline: "November 30, 2026",
    badgeColor: "bg-blue-100 text-blue-700 border-blue-200",
    country: "India",
    type: "Government",
    fundingType: "Fully Funded",
    focusType: "Need Based",
    gender: "All",
    state: "Uttar Pradesh",
    description: "Flagship scholarship program by the Uttar Pradesh government offering 100% tuition fee reimbursement and monthly stipends for undergraduate and postgraduate students studying in UP or authorized national institutions.",
    officialWebsite: "https://scholarship.up.gov.in",
    applicationStatus: "Open",
    requiredDocuments: [
      "UP Domicile / Niwas Praman Patra",
      "Income Certificate (under 2.5L)",
      "Caste Certificate (for OBC/SC/ST)",
      "College Admission Fee Receipt",
      "Previous Exam Marksheet",
      "Aadhaar Card linked Bank Account"
    ],
    selectionProcess: "Direct verification by College Nodal Officer and Social Welfare District Committee based on state portal rules.",
    faqs: [
      { q: "Can students studying outside UP apply?", a: "Yes, UP domicile students studying in AICTE/UGC approved institutions across India can apply under the other-state quota." }
    ]
  },
  {
    id: "mahadbt_ebc",
    name: "Rajarshi Chhatrapati Shahu Maharaj Shikshan Shulkh Shishyavrutti Yojna (EBC)",
    provider: "Higher & Technical Education Department, Government of Maharashtra",
    amount: "50% - 100% Tuition & Exam Fee Reimbursement",
    studyLevel: ["ug", "pg"],
    minMarks: 50,
    maxIncome: 8.0,
    categories: ["all"],
    eligibilityDesc: "Maharashtra domicile students from Economically Backward Class with family income under ₹8 Lakhs.",
    deadline: "December 31, 2026",
    badgeColor: "bg-orange-100 text-orange-700 border-orange-200",
    country: "India",
    type: "Government",
    fundingType: "Partially Funded",
    focusType: "Need Based",
    gender: "All",
    state: "Maharashtra",
    description: "Provides financial aid to students admitted through CAP rounds in Engineering, Medical, Architecture, Pharmacy, Management and other professional higher courses in Maharashtra.",
    officialWebsite: "https://mahadbt.maharashtra.gov.in",
    applicationStatus: "Open",
    requiredDocuments: [
      "Maharashtra Domicile Certificate",
      "Tehsildar issued Income Certificate (under ₹8L)",
      "CAP Allotment Letter",
      "Previous Year Marksheet",
      "Ration Card & Aadhaar Card"
    ],
    selectionProcess: "Verified online via MahaDBT portal and sanctioned directly into college/student accounts through DBT.",
    faqs: [
      { q: "Is CAP round admission mandatory?", a: "Yes, candidates must be admitted through the Centralized Admission Process (CAP)." }
    ]
  },
  {
    id: "delhi_merit_means",
    name: "Delhi Merit-cum-Means Financial Assistance Scheme",
    provider: "Directorate of Higher Education, Govt of NCT of Delhi",
    amount: "Up to 100% Tuition Fee Waiver",
    studyLevel: ["ug"],
    minMarks: 60,
    maxIncome: 6.0,
    categories: ["all"],
    eligibilityDesc: "Students pursuing undergraduate studies in state universities of Delhi with family income up to ₹6 Lakhs.",
    deadline: "November 15, 2026",
    badgeColor: "bg-emerald-100 text-emerald-700 border-emerald-200",
    country: "India",
    type: "Government",
    fundingType: "Fully Funded",
    focusType: "Need Based",
    gender: "All",
    state: "Delhi",
    description: "Supports meritorious students in Delhi State Universities (DTU, NSUT, IIIT-Delhi, IGDTUW, GGSIPU, AUD). Offers 100% fee waiver for NFSA card holders, 50% for income under ₹2.5L, and 25% for income between ₹2.5L and ₹6L.",
    officialWebsite: "https://edistrict.delhigovt.nic.in",
    applicationStatus: "Open",
    requiredDocuments: [
      "Delhi Domicile / Voter Card of parent",
      "Family Income Certificate / National Food Security Card",
      "Class 12 Marksheet with 60%+",
      "College Identity Card & Fee Receipt",
      "Cancelled Cheque / Passbook"
    ],
    selectionProcess: "State universities verify candidate admission, family ration cards, and disburse reimbursements directly.",
    faqs: [
      { q: "Which colleges are eligible?", a: "All Delhi State Public Universities (DTU, NSUT, IPU, Ambedkar University, DPSRU, etc.)." }
    ]
  },
  {
    id: "karnataka_ssp",
    name: "Karnataka State Scholarship Portal (SSP) Post-Matric",
    provider: "Social Welfare & Backward Classes Dept, Government of Karnataka",
    amount: "Complete Tuition Fee Reimbursement + Maintenance Stipend",
    studyLevel: ["ug", "pg"],
    minMarks: 50,
    maxIncome: 2.5,
    categories: ["all"],
    eligibilityDesc: "Karnataka domicile students enrolled in higher education colleges recognized in Karnataka.",
    deadline: "December 30, 2026",
    badgeColor: "bg-yellow-100 text-yellow-800 border-yellow-200",
    country: "India",
    type: "Government",
    fundingType: "Fully Funded",
    focusType: "Need Based",
    gender: "All",
    state: "Karnataka",
    description: "Comprehensive single-portal financial assistance platform for SC, ST, OBC, and EBC students in Karnataka pursuing professional engineering, medical, degree, and diploma courses.",
    officialWebsite: "https://ssp.postmatric.karnataka.gov.in",
    applicationStatus: "Open",
    requiredDocuments: [
      "Karnataka RD Number (Caste & Income Certificate)",
      "Student SATS / College Registration ID",
      "Aadhaar Number linked with NPCI mapper",
      "Fee Receipts and Previous Marksheets"
    ],
    selectionProcess: "Automated online paperless approval via SSP and Karnataka e-Governance engine directly mapped to college fee structures.",
    faqs: [
      { q: "Is Vidyasiri fee concession included?", a: "Yes, hostel maintenance allowance and fee concessions are seamlessly processed through SSP." }
    ]
  },
  {
    id: "wb_svmcm",
    name: "Swami Vivekananda Merit-cum-Means Scholarship (SVMCM)",
    provider: "Higher Education Department, Government of West Bengal",
    amount: "₹12,000 to ₹60,000 per year",
    studyLevel: ["ug", "pg", "phd"],
    minMarks: 60,
    maxIncome: 2.5,
    categories: ["all"],
    eligibilityDesc: "West Bengal domicile students securing 60%+ marks in Madhyamik / Higher Secondary with income under ₹2.5L.",
    deadline: "January 15, 2027",
    badgeColor: "bg-teal-100 text-teal-800 border-teal-200",
    country: "India",
    type: "Government",
    fundingType: "Partially Funded",
    focusType: "Merit Based",
    gender: "All",
    state: "West Bengal",
    description: "Prestigious state scholarship scheme in West Bengal assisting meritorious students from underprivileged backgrounds for general degree, engineering, medical, polytechnic, and PG courses.",
    officialWebsite: "https://svmcm.wbhed.gov.in",
    applicationStatus: "Open",
    requiredDocuments: [
      "Proof of admission in institution in West Bengal",
      "Income Certificate from BDO / SDO",
      "Class 10 and 12 Board Marksheets",
      "Domicile Certificate / Aadhaar Card",
      "Bank Account details"
    ],
    selectionProcess: "State-wide merit ranking among applicants from each stream and course level.",
    faqs: [
      { q: "What is the scholarship rate for engineering?", a: "Engineering students receive ₹60,000 per year (₹5,000 per month)." }
    ]
  },
  {
    id: "bihar_pms",
    name: "Bihar Post Matric Scholarship (PMS)",
    provider: "Education Department, Government of Bihar",
    amount: "Compulsory Non-Refundable Fee + Up to ₹25,000 Maintenance Allowance",
    studyLevel: ["ug", "pg"],
    minMarks: 50,
    maxIncome: 3.0,
    categories: ["all"],
    eligibilityDesc: "Bihar permanent residents studying in recognized colleges in Bihar or national institutions.",
    deadline: "December 15, 2026",
    badgeColor: "bg-rose-100 text-rose-700 border-rose-200",
    country: "India",
    type: "Government",
    fundingType: "Partially Funded",
    focusType: "Need Based",
    gender: "All",
    state: "Bihar",
    description: "Dedicated scholarship scheme by the Government of Bihar supporting BC, EBC, SC, and ST students enrolled in post-matric courses across state and national colleges.",
    officialWebsite: "https://pmsonline.bih.nic.in",
    applicationStatus: "Open",
    requiredDocuments: [
      "Bihar Residential / Niwas Certificate",
      "Caste Certificate issued by Revenue Officer",
      "Income Certificate (under ₹3L)",
      "Fee structure of current college & receipt"
    ],
    selectionProcess: "Physical or digital verification by institution committee followed by District Welfare Officer sanction.",
    faqs: [
      { q: "Is this scholarship open to students studying outside Bihar?", a: "Yes, students studying in central/national institutions outside Bihar are also eligible." }
    ]
  },
  {
    id: "gujarat_mysy",
    name: "Mukhyamantri Yuva Swavalamban Yojana (MYSY)",
    provider: "Education Department, Government of Gujarat",
    amount: "50% Tuition Fee (Up to ₹2,00,000/yr for Medical, ₹50,000/yr for Engineering)",
    studyLevel: ["ug"],
    minMarks: 80,
    maxIncome: 6.0,
    categories: ["all"],
    eligibilityDesc: "Gujarat board students with 80+ percentile in 12th pursuing diploma or degree courses.",
    deadline: "December 31, 2026",
    badgeColor: "bg-sky-100 text-sky-700 border-sky-200",
    country: "India",
    type: "Government",
    fundingType: "Partially Funded",
    focusType: "Merit Based",
    gender: "All",
    state: "Gujarat",
    description: "High-impact Gujarat state scheme supporting bright youths from all communities with tuition grants, book/equipment allowances, and hostel meal subsidies.",
    officialWebsite: "https://mysy.guj.nic.in",
    applicationStatus: "Open",
    requiredDocuments: [
      "Gujarat Board 10th & 12th Marksheets (80+ Percentile)",
      "Income Certificate (Family income under ₹6L)",
      "Admission Slip and College Fee Receipt",
      "Aadhaar Card and Bank Passbook"
    ],
    selectionProcess: "Document verification at designated Help Centers across Gujarat colleges.",
    faqs: [
      { q: "What is the assistance for engineering?", a: "Up to 50% of tuition fees or ₹50,000 per year, whichever is lower." }
    ]
  },
  {
    id: "rajasthan_cm_higher_edu",
    name: "Chief Minister's Higher Education Scholarship Scheme",
    provider: "Department of College Education, Government of Rajasthan",
    amount: "₹5,000 to ₹10,000 per year",
    studyLevel: ["ug"],
    minMarks: 60,
    maxIncome: 2.5,
    categories: ["all"],
    eligibilityDesc: "Rajasthan domicile students within first 1 Lakh merit list in 12th board with family income under ₹2.5L.",
    deadline: "November 30, 2026",
    badgeColor: "bg-amber-100 text-amber-800 border-amber-200",
    country: "India",
    type: "Government",
    fundingType: "Partially Funded",
    focusType: "Merit Based",
    gender: "All",
    state: "Rajasthan",
    description: "Financial assistance by Rajasthan government for low-income meritorious school graduates pursuing regular degree courses in state colleges and universities.",
    officialWebsite: "https://hte.rajasthan.gov.in",
    applicationStatus: "Open",
    requiredDocuments: [
      "Jan Aadhaar Card / Domicile Certificate",
      "Income Certificate (under ₹2.5 Lakhs)",
      "12th Board Marksheet (Priority list verification)",
      "College Enrollment Fee Receipt"
    ],
    selectionProcess: "Online application via Rajasthan SSO portal; verified by college nodal officers.",
    faqs: [
      { q: "Is Jan Aadhaar mandatory?", a: "Yes, all Rajasthan scholarships require authentication via Jan Aadhaar." }
    ]
  },
  {
    id: "mp_mmvy",
    name: "Mukhyamantri Medhavi Vidyarthi Yojana (MMVY)",
    provider: "Department of Technical Education, Government of Madhya Pradesh",
    amount: "100% Tuition Fee Paid by State Government",
    studyLevel: ["ug"],
    minMarks: 70,
    maxIncome: 6.0,
    categories: ["all"],
    eligibilityDesc: "MP board 70%+ scorers or CBSE/ICSE 85%+ scorers with family income under ₹6L admitted to recognized courses.",
    deadline: "January 31, 2027",
    badgeColor: "bg-violet-100 text-violet-700 border-violet-200",
    country: "India",
    type: "Government",
    fundingType: "Fully Funded",
    focusType: "Merit Based",
    gender: "All",
    state: "Madhya Pradesh",
    description: "Flagship Madhya Pradesh scheme where the state government pays the entire course fee for meritorious students admitted to engineering, medical, law, and degree colleges across India.",
    officialWebsite: "https://scholarshipportal.mp.nic.in",
    applicationStatus: "Open",
    requiredDocuments: [
      "MP Mool Niwas (Domicile) Certificate",
      "Samagra ID and Aadhaar Card",
      "Income Certificate issued by Executive Magistrate",
      "JEE / NEET / CLAT scorecards or 12th Marksheet",
      "College Admission Slip"
    ],
    selectionProcess: "State scholarship portal automated validation against board exam roll numbers and national entrance ranks.",
    faqs: [
      { q: "Does MMVY pay private college fees?", a: "Yes, for eligible professional courses, the state covers full tuition fees." }
    ]
  },
  {
    id: "uk_post_matric",
    name: "Uttarakhand State Post Matric Scholarship Scheme",
    provider: "Social Welfare Department, Government of Uttarakhand",
    amount: "Full Tuition Fee + ₹13,500/year Maintenance Allowance",
    studyLevel: ["ug", "pg"],
    minMarks: 50,
    maxIncome: 2.5,
    categories: ["all"],
    eligibilityDesc: "Permanent residents of Uttarakhand enrolled in recognized professional and degree courses.",
    deadline: "December 15, 2026",
    badgeColor: "bg-emerald-100 text-emerald-800 border-emerald-200",
    country: "India",
    type: "Government",
    fundingType: "Fully Funded",
    focusType: "Need Based",
    gender: "All",
    state: "Uttarakhand",
    description: "Financial assistance for meritorious and needy students belonging to Uttarakhand studying in colleges within Uttarakhand or premier institutions across India.",
    officialWebsite: "https://scholarships.gov.in",
    applicationStatus: "Open",
    requiredDocuments: [
      "Uttarakhand Sthai Niwas Praman Patra",
      "Family Income Certificate",
      "High School & Intermediate Marksheets",
      "College Admission Letter and Fee Receipt"
    ],
    selectionProcess: "Processed through National Scholarship Portal (NSP) with state committee endorsement.",
    faqs: [
      { q: "Can students in Dehradun private universities apply?", a: "Yes, students in UGC and state recognized universities are fully eligible." }
    ]
  },
  {
    id: "ts_epass",
    name: "Telangana ePASS Post-Matric Scholarship",
    provider: "Scheduled Castes Development Dept, Government of Telangana",
    amount: "100% Tuition Fee Reimbursement + Special Mess Allowance",
    studyLevel: ["ug", "pg"],
    minMarks: 50,
    maxIncome: 2.0,
    categories: ["all"],
    eligibilityDesc: "Telangana students admitted under convener quota in recognized colleges with family income under ₹2.0L (₹1.5L for rural).",
    deadline: "December 31, 2026",
    badgeColor: "bg-indigo-100 text-indigo-800 border-indigo-200",
    country: "India",
    type: "Government",
    fundingType: "Fully Funded",
    focusType: "Need Based",
    gender: "All",
    state: "Telangana",
    description: "Telangana's premier fee reimbursement scheme ensuring accessible engineering, medicine, management, and arts education for students from backward and economically weaker sections.",
    officialWebsite: "https://telanganaepass.cgg.gov.in",
    applicationStatus: "Open",
    requiredDocuments: [
      "Telangana Integrated Caste & Nativity Certificate",
      "MeeSeva Income Certificate",
      "SSC & Intermediate Marksheets",
      "TS EAMCET / ICET / POLYCET Allotment Order"
    ],
    selectionProcess: "Biometric authentication and verification by College Principal and District Officers via ePASS.",
    faqs: [
      { q: "Is management quota admission eligible?", a: "No, only students admitted through state convener quota qualify." }
    ]
  },
  {
    id: "ap_jvd",
    name: "Jagananna Vidya Deevena (RTF Scheme)",
    provider: "Higher Education Department, Government of Andhra Pradesh",
    amount: "Complete Fee Reimbursement credited quarterly",
    studyLevel: ["ug", "pg"],
    minMarks: 50,
    maxIncome: 2.5,
    categories: ["all"],
    eligibilityDesc: "Students pursuing ITI, Polytechnic, Degree, B.Tech, MBA, MCA, Pharmacy in Andhra Pradesh.",
    deadline: "December 15, 2026",
    badgeColor: "bg-blue-100 text-blue-800 border-blue-200",
    country: "India",
    type: "Government",
    fundingType: "Fully Funded",
    focusType: "Need Based",
    gender: "All",
    state: "Andhra Pradesh",
    description: "Flagship welfare initiative providing 100% fee reimbursement directly into mothers' bank accounts for students pursuing higher education degrees in Andhra Pradesh colleges.",
    officialWebsite: "https://jnanabhumi.ap.gov.in",
    applicationStatus: "Open",
    requiredDocuments: [
      "Rice Card / Integrated Income Certificate",
      "Navasakam Student Verification ID",
      "Aadhaar Card of student and mother",
      "75% minimum biometric attendance record"
    ],
    selectionProcess: "Village / Ward Secretariat social audit followed by Jnanabhumi portal approval.",
    faqs: [
      { q: "Is attendance mandatory?", a: "Yes, minimum 75% biometric attendance in college is mandatory." }
    ]
  },
  {
    id: "jk_pmsss",
    name: "AICTE Prime Minister's Special Scholarship Scheme (PMSSS) for J&K and Ladakh",
    provider: "AICTE & Ministry of Education, Government of India",
    amount: "Full Academic Fee (Up to ₹3,00,000/yr) + ₹1,00,000 Maintenance Allowance",
    studyLevel: ["ug"],
    minMarks: 60,
    maxIncome: 8.0,
    categories: ["all"],
    eligibilityDesc: "Domicile of J&K and Ladakh passing 12th from JKBOSE/CBSE in J&K with family income under ₹8L.",
    deadline: "August 31, 2026",
    badgeColor: "bg-indigo-100 text-indigo-800 border-indigo-200",
    country: "India",
    type: "Government",
    fundingType: "Fully Funded",
    focusType: "Merit Based",
    gender: "All",
    state: "Jammu and Kashmir",
    description: "Premier national scholarship exclusively for youth of J&K and Ladakh to study in top colleges and universities across India, covering complete tuition and living costs.",
    officialWebsite: "https://aicte-jk-scholarship-gov.in",
    applicationStatus: "Open",
    requiredDocuments: [
      "Domicile Certificate of J&K / Ladakh",
      "Income Certificate issued by Tehsildar (under 8 Lakhs)",
      "Class 10 and 12 Marksheets",
      "Aadhaar Card and Bank Details"
    ],
    selectionProcess: "Counseling and supernumerary seat allotment in institutions outside J&K conducted directly by AICTE.",
    faqs: [
      { q: "Is the living allowance paid to the student?", a: "Yes, ₹1,00,000 per year maintenance allowance is directly credited to the student's savings account in 10 equal installments." }
    ]
  },

  // ==========================================
  // 4. PREMIER INTERNATIONAL FELLOWSHIPS & GRANTS
  // ==========================================
  {
    id: "fulbright_us",
    name: "Fulbright-Nehru Master's Fellowships",
    provider: "United States-India Educational Foundation (USIEF)",
    amount: "Fully Funded (100% Tuition, Living Stipend, J-1 Visa, Health Insurance & Flights)",
    studyLevel: ["pg"],
    minMarks: 55,
    maxIncome: 99.0,
    categories: ["all"],
    eligibilityDesc: "Indian citizens with 4-year Bachelor's degree (or Master's) and 3+ years of full-time professional work experience.",
    deadline: "May 15, 2026",
    badgeColor: "bg-amber-100 text-amber-800 border-amber-200",
    country: "United States",
    type: "International",
    fundingType: "Fully Funded",
    focusType: "Merit Based",
    gender: "All",
    state: "All",
    description: "Flagship prestigious US government scholarship enabling exceptional Indian professionals to pursue a 1 to 2-year Master's degree at selected top American colleges and universities.",
    officialWebsite: "https://www.usief.org.in",
    applicationStatus: "Open",
    requiredDocuments: [
      "Completed USIEF online application form",
      "Three confidential letters of recommendation",
      "Detailed Statement of Purpose and Personal Statement",
      "Bachelor's degree transcripts and degree certificate",
      "Official GRE and TOEFL/IELTS scorecards (if required)"
    ],
    selectionProcess: "Rigorous multi-tier evaluation by national subject specialists followed by personal interviews with the Indo-American board in New Delhi.",
    faqs: [
      { q: "Which disciplines are supported?", a: "Arts, Heritage Conservation, Environmental Science, Journalism, International Relations, Public Administration, Public Health, and Urban Planning." },
      { q: "Must I return to India after completion?", a: "Yes, J-1 visa regulations require scholars to return to India for at least two years after completing their degree." }
    ]
  },
  {
    id: "chevening_uk",
    name: "Chevening Scholarships",
    provider: "Foreign, Commonwealth & Development Office (FCDO), UK Government",
    amount: "Fully Funded (Full University Fees, Monthly Living Allowance, Return Flights & Visa)",
    studyLevel: ["pg"],
    minMarks: 60,
    maxIncome: 99.0,
    categories: ["all"],
    eligibilityDesc: "Graduates with minimum 2 years (2,800 hours) of demonstrable work experience wishing to pursue a 1-year Master's in the UK.",
    deadline: "November 03, 2026",
    badgeColor: "bg-purple-100 text-purple-800 border-purple-200",
    country: "United Kingdom",
    type: "International",
    fundingType: "Fully Funded",
    focusType: "Merit Based",
    gender: "All",
    state: "All",
    description: "The UK government's international flagship awards programme. Grants exceptional emerging global leaders full funding to study a one-year Master's degree at any UK university.",
    officialWebsite: "https://www.chevening.org",
    applicationStatus: "Open",
    requiredDocuments: [
      "Four 500-word essays: Leadership, Networking, Study in the UK, Career Plan",
      "Two professional reference letters",
      "Valid Indian passport",
      "Three eligible UK university Master's course selections",
      "Undergraduate degree certificates and official transcripts"
    ],
    selectionProcess: "Rigorous global selection: written essay shortlisting followed by panel interview at the British High Commission in India.",
    faqs: [
      { q: "Can internships count towards the 2 years experience?", a: "Yes, full-time and part-time paid employment, internships, and documented volunteering count towards the 2,800 hour requirement." }
    ]
  },
  {
    id: "commonwealth_uk",
    name: "Commonwealth Master's & PhD Scholarships",
    provider: "Commonwealth Scholarship Commission (CSC), UK",
    amount: "Fully Funded (Full Tuition, Approved Airfare, £1,347/month Living Stipend)",
    studyLevel: ["pg", "phd"],
    minMarks: 65,
    maxIncome: 99.0,
    categories: ["all"],
    eligibilityDesc: "Indian citizens unable to afford UK studies without funding, applying for full-time taught Master's or PhD in the UK.",
    deadline: "December 12, 2026",
    badgeColor: "bg-indigo-100 text-indigo-800 border-indigo-200",
    country: "United Kingdom",
    type: "International",
    fundingType: "Fully Funded",
    focusType: "Need Based",
    gender: "All",
    state: "All",
    description: "Aimed at talented, motivated individuals whose proposed study plan impacts sustainable development goals (health, education, environment, tech).",
    officialWebsite: "https://cscuk.fcdo.gov.uk",
    applicationStatus: "Open",
    requiredDocuments: [
      "Proof of citizenship",
      "Full academic transcripts and degree certificates",
      "Detailed development impact statement",
      "Two references submitted online directly by referees"
    ],
    selectionProcess: "Nomination by Indian Ministry of Education followed by CSC independent academic review.",
    faqs: [
      { q: "Can I apply directly without a nominating body?", a: "Applications must be submitted via the CSC online application system alongside the Ministry of Education India nominating portal." }
    ]
  },
  {
    id: "vanier_canada",
    name: "Vanier Canada Graduate Scholarships",
    provider: "Government of Canada (CIHR, NSERC, SSHRC)",
    amount: "$50,000 CAD per year for three years (PhD)",
    studyLevel: ["phd"],
    minMarks: 80,
    maxIncome: 99.0,
    categories: ["all"],
    eligibilityDesc: "Students nominated by a Canadian institution who are pursuing their first doctoral degree in health, engineering, natural sciences, or social sciences.",
    deadline: "November 01, 2026",
    badgeColor: "bg-red-100 text-red-800 border-red-200",
    country: "Canada",
    type: "International",
    fundingType: "Fully Funded",
    focusType: "Merit Based",
    gender: "All",
    state: "All",
    description: "Canada's most prestigious doctoral award program, designed to attract top-tier global doctoral scholars to Canadian universities based on academic excellence, research potential, and leadership.",
    officialWebsite: "https://vanier.gc.ca",
    applicationStatus: "Open",
    requiredDocuments: [
      "Canadian institution institutional nomination",
      "Detailed research proposal and bibliography",
      "Personal leadership statement",
      "Two referee assessments and one leadership reference",
      "Official academic transcripts"
    ],
    selectionProcess: "Institutional selection followed by national federal peer-review committee evaluation in Canada.",
    faqs: [
      { q: "Can I apply before gaining admission in a Canadian university?", a: "No, you must be formally nominated by the Canadian university where you intend to pursue your PhD." }
    ]
  },
  {
    id: "ontario_graduate_canada",
    name: "Ontario Graduate Scholarship (OGS)",
    provider: "Government of Ontario & Ontario Universities",
    amount: "Up to $15,000 CAD per year",
    studyLevel: ["pg", "phd"],
    minMarks: 75,
    maxIncome: 99.0,
    categories: ["all"],
    eligibilityDesc: "International and domestic students enrolled in master's or doctoral programs at participating universities in Ontario (e.g. UofT, Waterloo, McMaster).",
    deadline: "January 15, 2027",
    badgeColor: "bg-orange-100 text-orange-800 border-orange-200",
    country: "Canada",
    type: "International",
    fundingType: "Partially Funded",
    focusType: "Merit Based",
    gender: "All",
    state: "All",
    description: "Co-funded by the provincial government of Ontario and participating universities to encourage graduate studies across all disciplines.",
    officialWebsite: "https://osap.gov.on.ca",
    applicationStatus: "Open",
    requiredDocuments: [
      "University graduate application proof",
      "Two academic letters of reference",
      "Official university transcripts",
      "Statement of academic intent / research summary"
    ],
    selectionProcess: "Evaluated internally by the graduate faculty admissions committee of the respective Ontario university.",
    faqs: [
      { q: "Is it valid at all Canadian universities?", a: "No, it is strictly valid only at participating universities located in the province of Ontario." }
    ]
  },
  {
    id: "australia_awards",
    name: "Australia Awards Scholarships",
    provider: "Department of Foreign Affairs and Trade (DFAT), Australian Government",
    amount: "Fully Funded (Full Tuition, Return Flights, Living Allowance, Overseas Student Health Cover)",
    studyLevel: ["pg"],
    minMarks: 65,
    maxIncome: 99.0,
    categories: ["all"],
    eligibilityDesc: "High-achieving Indian graduates committed to contributing to bilateral research, public policy, sustainable mining, healthcare, or water security.",
    deadline: "April 30, 2026",
    badgeColor: "bg-emerald-100 text-emerald-800 border-emerald-200",
    country: "Australia",
    type: "International",
    fundingType: "Fully Funded",
    focusType: "Merit Based",
    gender: "All",
    state: "All",
    description: "Prestigious long-term international awards administered by DFAT providing full financial coverage for postgraduate degrees at world-class Australian universities.",
    officialWebsite: "https://www.dfat.gov.au",
    applicationStatus: "Open",
    requiredDocuments: [
      "Certified copies of all degree qualifications",
      "IELTS / TOEFL certificate (min IELTS 6.5 with no band under 6.0)",
      "Curriculum Vitae highlighting work experience",
      "Development impact re-integration plan",
      "Two academic / professional reference letters"
    ],
    selectionProcess: "Initial compliance check, merit shortlisting, and rigorous panel interview by the Australian High Commission.",
    faqs: [
      { q: "Can I bring my family?", a: "Australia Awards covers the scholar's expenses only; dependent family members must be supported independently." }
    ]
  },
  {
    id: "daad_germany",
    name: "DAAD Postgraduate Scholarships (EPOS & Helmut Schmidt)",
    provider: "German Academic Exchange Service (DAAD)",
    amount: "Fully Funded (€934 to €1,300/month stipend, travel allowance, health insurance, study allowance)",
    studyLevel: ["pg", "phd"],
    minMarks: 70,
    maxIncome: 99.0,
    categories: ["all"],
    eligibilityDesc: "Graduates with minimum 2 years of relevant professional work experience wishing to pursue development-related Master's or PhD in Germany.",
    deadline: "October 15, 2026",
    badgeColor: "bg-blue-100 text-blue-800 border-blue-200",
    country: "Germany",
    type: "International",
    fundingType: "Fully Funded",
    focusType: "Merit Based",
    gender: "All",
    state: "All",
    description: "Fully funded postgraduate fellowships for students from developing nations to study English-taught Master's or PhD programs at German public universities.",
    officialWebsite: "https://www.daad.de",
    applicationStatus: "Open",
    requiredDocuments: [
      "DAAD application form",
      "Hand-signed Europass format CV",
      "Letter of Motivation with reference to current job (max 2 pages)",
      "Academic degree certificates & transcripts",
      "Certificate of minimum 2 years full-time work experience",
      "English proficiency score (IELTS / TOEFL)"
    ],
    selectionProcess: "Evaluated by university selection committee and DAAD expert panel based on academic background and professional relevance.",
    faqs: [
      { q: "Are public universities in Germany tuition-free?", a: "Yes, tuition is free in German public universities; DAAD covers living stipends, health insurance, and return airfare." }
    ]
  },
  {
    id: "eiffel_france",
    name: "Eiffel Excellence Scholarship Programme",
    provider: "Ministry of Europe and Foreign Affairs, French Government (Campus France)",
    amount: "Fully Funded (Monthly stipend of €1,181 to €1,700, international airfare, health insurance & cultural activities)",
    studyLevel: ["pg", "phd"],
    minMarks: 75,
    maxIncome: 99.0,
    categories: ["all"],
    eligibilityDesc: "Outstanding international candidates nominated by French higher education institutions in Science & Tech, Economics, Law, and Political Science.",
    deadline: "January 10, 2027",
    badgeColor: "bg-indigo-100 text-indigo-800 border-indigo-200",
    country: "France",
    type: "International",
    fundingType: "Fully Funded",
    focusType: "Merit Based",
    gender: "All",
    state: "All",
    description: "Established by the French Ministry for Europe and Foreign Affairs to enable French higher education establishments to attract top foreign students for master's and PhD courses.",
    officialWebsite: "https://www.campusfrance.org",
    applicationStatus: "Open",
    requiredDocuments: [
      "French University endorsement and institutional nomination",
      "Comprehensive CV highlighting research / professional excellence",
      "Statement of professional goals and study plan",
      "Language test certificates (English and/or French)",
      "Full academic transcripts"
    ],
    selectionProcess: "Direct institutional evaluation by French universities followed by Campus France ministerial selection panel.",
    faqs: [
      { q: "Can I apply independently to Campus France?", a: "No, applications submitted directly by students are not accepted. The French university must submit the application on your behalf." }
    ]
  },
  {
    id: "ireland_goi_ies",
    name: "Government of Ireland International Education Scholarship (GOI-IES)",
    provider: "Higher Education Authority (HEA), Government of Ireland",
    amount: "€10,000 Living Stipend + 100% Tuition Fee Waiver for 1 Year",
    studyLevel: ["pg"],
    minMarks: 65,
    maxIncome: 99.0,
    categories: ["all"],
    eligibilityDesc: "Non-EU/EEA students with an offer of admission for a 1-year Master's degree at an eligible Irish higher education institution.",
    deadline: "March 24, 2026",
    badgeColor: "bg-emerald-100 text-emerald-800 border-emerald-200",
    country: "Ireland",
    type: "International",
    fundingType: "Fully Funded",
    focusType: "Merit Based",
    gender: "All",
    state: "All",
    description: "Awarded annually by the Government of Ireland to 60 high-caliber international students studying at universities like Trinity College Dublin, UCD, UCC, and University of Galway.",
    officialWebsite: "https://hea.ie",
    applicationStatus: "Open",
    requiredDocuments: [
      "Formal unconditional offer letter from an Irish Higher Education Institution",
      "Two academic recommendation letters",
      "Statement of purpose explaining interest in Ireland",
      "Academic transcripts and English language proficiency certificate"
    ],
    selectionProcess: "Independent panel assessment coordinated by the Higher Education Authority of Ireland.",
    faqs: [
      { q: "Is post-study work visa permitted in Ireland?", a: "Yes, graduates of master's programs in Ireland are eligible for the 24-month Third Level Graduate Scheme work permit." }
    ]
  },
  {
    id: "mext_japan",
    name: "Japanese Government (MEXT) Postgraduate Scholarship",
    provider: "Ministry of Education, Culture, Sports, Science and Technology (MEXT), Japan",
    amount: "Fully Funded (100% Tuition, 143,000–145,000 JPY/month stipend + Return Airfare)",
    studyLevel: ["pg", "phd"],
    minMarks: 70,
    maxIncome: 99.0,
    categories: ["all"],
    eligibilityDesc: "Indian graduates under 35 years of age with minimum 65-70% marks pursuing Master's or Doctoral research in Japan.",
    deadline: "May 20, 2026",
    badgeColor: "bg-rose-100 text-rose-800 border-rose-200",
    country: "Japan",
    type: "International",
    fundingType: "Fully Funded",
    focusType: "Merit Based",
    gender: "All",
    state: "All",
    description: "One of Asia's most generous scholarships, funding international scholars to conduct Master's, Doctoral, and Research studies at premier Japanese universities (Tokyo, Kyoto, Osaka).",
    officialWebsite: "https://www.in.emb-japan.go.jp",
    applicationStatus: "Open",
    requiredDocuments: [
      "MEXT prescribed application form",
      "Detailed Field of Study and Research Program Plan",
      "Certified transcripts from all attended universities",
      "Letter of recommendation from university dean or advisor",
      "Abstract of theses"
    ],
    selectionProcess: "Preliminary document screening, written examination (Japanese and English), and personal interview at the Embassy of Japan in New Delhi.",
    faqs: [
      { q: "Is Japanese language proficiency required?", a: "Not mandatory for English-medium scientific programs, but scholarship includes a 6-month preparatory Japanese language training course." }
    ]
  },
  {
    id: "singa_singapore",
    name: "Singapore International Graduate Award (SINGA)",
    provider: "A*STAR, NTU, NUS & SUTD, Government of Singapore",
    amount: "Fully Funded (Tuition fees, SGD 2,700–3,200/month stipend, airfare grant & settling-in allowance)",
    studyLevel: ["phd"],
    minMarks: 75,
    maxIncome: 99.0,
    categories: ["all"],
    eligibilityDesc: "International graduates with excellent academic results and passion for PhD research in Biomedical, Physical, and Engineering Sciences in Singapore.",
    deadline: "December 01, 2026",
    badgeColor: "bg-red-100 text-red-800 border-red-200",
    country: "Singapore",
    type: "International",
    fundingType: "Fully Funded",
    focusType: "Merit Based",
    gender: "All",
    state: "All",
    description: "Collaboration between A*STAR, Nanyang Technological University (NTU), National University of Singapore (NUS), and Singapore University of Technology and Design (SUTD).",
    officialWebsite: "https://www.a-star.edu.sg/singa",
    applicationStatus: "Open",
    requiredDocuments: [
      "Passport details",
      "Certified bachelor's and master's academic transcripts",
      "Two academic recommendation reports submitted online",
      "Statement of research interests"
    ],
    selectionProcess: "Rigorous academic evaluation by A*STAR researchers followed by online interview panel.",
    faqs: [
      { q: "Are GRE/IELTS mandatory for SINGA?", a: "While beneficial, GRE, TOEFL, and IELTS are not strictly compulsory; candidates are assessed on overall academic excellence and interview." }
    ]
  },
  {
    id: "erasmus_mundus_eu",
    name: "Erasmus Mundus Joint Master Degrees (EMJMD)",
    provider: "European Commission, European Union",
    amount: "Fully Funded (€1,400/month living allowance, full tuition fee waiver, travel and installation grants)",
    studyLevel: ["pg"],
    minMarks: 70,
    maxIncome: 99.0,
    categories: ["all"],
    eligibilityDesc: "Graduates worldwide with strong academic records applying for prestigious integrated joint master's programs across at least 2 European nations.",
    deadline: "January 31, 2027",
    badgeColor: "bg-blue-100 text-blue-900 border-blue-200",
    country: "European Union",
    type: "International",
    fundingType: "Fully Funded",
    focusType: "Merit Based",
    gender: "All",
    state: "All",
    description: "Prestigious high-level integrated study programs designed and delivered by an international partnership of European higher education institutions, offering study across 2 to 3 countries.",
    officialWebsite: "https://erasmus-plus.ec.europa.eu",
    applicationStatus: "Open",
    requiredDocuments: [
      "Curriculum Vitae in Europass format",
      "Undergraduate degree diploma and transcripts",
      "Proof of English proficiency (IELTS 6.5+ / TOEFL 90+)",
      "Two academic reference letters",
      "Motivation letter tailored to the specific consortium"
    ],
    selectionProcess: "Consortium-level evaluation based on academic excellence, motivation, and international study potential.",
    faqs: [
      { q: "How many programs can I apply for?", a: "You can apply for up to three different Erasmus Mundus programs in the same application cycle." }
    ]
  },
  {
    id: "manaaki_nz",
    name: "Manaaki New Zealand Scholarships",
    provider: "Ministry of Foreign Affairs and Trade (MFAT), Government of New Zealand",
    amount: "Fully Funded (Full tuition fees, living allowance NZ$531/week, establishment allowance NZ$3,000, medical insurance, travel)",
    studyLevel: ["pg", "phd"],
    minMarks: 65,
    maxIncome: 99.0,
    categories: ["all"],
    eligibilityDesc: "Citizens of partner developing nations including India pursuing Postgraduate Diplomas, Master's, or PhD qualifications in priority developmental fields.",
    deadline: "February 28, 2027",
    badgeColor: "bg-teal-100 text-teal-900 border-teal-200",
    country: "New Zealand",
    type: "International",
    fundingType: "Fully Funded",
    focusType: "Merit Based",
    gender: "All",
    state: "All",
    description: "New Zealand Government's premier international development scholarship supporting high-caliber candidates who are committed to creating positive economic, social, or environmental change.",
    officialWebsite: "https://www.nzscholarships.govt.nz",
    applicationStatus: "Open",
    requiredDocuments: [
      "Passport details and verified academic transcripts",
      "IELTS Academic (minimum 6.5 with no band less than 6.0)",
      "Work experience evidence (minimum 1-2 years relevant experience)",
      "Development impact statement and career development plan"
    ],
    selectionProcess: "Rigorous online eligibility screening, psychometric testing, interview panels, and university admission clearance.",
    faqs: [
      { q: "Is work experience mandatory for Manaaki New Zealand?", a: "Yes, candidates must possess at least 12 months of full-time work experience related to their chosen study sector." }
    ]
  },
  {
    id: "maeci_italy",
    name: "Italian Government MAECI Scholarships",
    provider: "Ministry of Foreign Affairs and International Cooperation, Govt of Italy",
    amount: "Fully Funded (€900/month living allowance, full university tuition fee exemption, health insurance)",
    studyLevel: ["pg", "phd"],
    minMarks: 65,
    maxIncome: 99.0,
    categories: ["all"],
    eligibilityDesc: "International students pursuing Master's Degree (Laurea Magistrale 2° ciclo), PhD courses, or research projects at accredited Italian public institutions.",
    deadline: "June 14, 2027",
    badgeColor: "bg-emerald-100 text-emerald-900 border-emerald-200",
    country: "Italy",
    type: "International",
    fundingType: "Fully Funded",
    focusType: "Merit Based",
    gender: "All",
    state: "All",
    description: "The Italian Government awards grants to promote international cooperation in culture, science, and technology and enhance Italy's economic ecosystem.",
    officialWebsite: "https://studyinitaly.esteri.it",
    applicationStatus: "Open",
    requiredDocuments: [
      "Valid Passport / National ID",
      "Official bachelor's degree transcript and certificate with Apostille / CIMEA",
      "Certificate of knowledge of English (CEFR B2 minimum) or Italian (CEFR B2)",
      "Statement of Purpose and 2 Academic Recommendation Letters"
    ],
    selectionProcess: "Evaluated by Italian diplomatic missions (Embassy/Consulate) and MAECI joint selection committee.",
    faqs: [
      { q: "What is the age limit for the MAECI scholarship?", a: "For Master's degrees, applicants must not have reached 28 years of age by the deadline date." }
    ]
  },
  {
    id: "dsu_toscana_italy",
    name: "Italian Regional DSU Scholarship (Diritto allo Studio Universitario)",
    provider: "Regional Authorities of Italy (Lombardy, Tuscany, Lazio, Piedmont)",
    amount: "Up to €7,500/year stipend + 100% Tuition Waiver + Free Meals & Student Housing",
    studyLevel: ["ug", "pg"],
    minMarks: 60,
    maxIncome: 8.0,
    categories: ["all"],
    eligibilityDesc: "Students admitted to public Italian universities with an equivalent family financial economic indicator (ISEE Parificato) under €25,000 (~₹8 Lakhs/year).",
    deadline: "August 31, 2027",
    badgeColor: "bg-green-100 text-green-900 border-green-200",
    country: "Italy",
    type: "International",
    fundingType: "Fully Funded",
    focusType: "Need Based",
    gender: "All",
    state: "All",
    description: "Regional Italian government welfare grant ensuring that capable and worthy students, even if lacking financial means, can attain the highest levels of university education in Italy.",
    officialWebsite: "https://www.dsu.toscana.it",
    applicationStatus: "Open",
    requiredDocuments: [
      "Family Income Certificate (Apostilled & translated to Italian)",
      "Family Composition / Ration Card / Family Register",
      "Property / Real Estate Certificate of Family Residence",
      "University Pre-enrollment Summary (Universitaly) and Passport copy"
    ],
    selectionProcess: "Merit ranking based on ISEE-U parificato family financial scoring and credits achieved.",
    faqs: [
      { q: "Do I need IELTS for DSU scholarship?", a: "DSU itself does not require IELTS; university admission requirements apply." }
    ]
  },
  {
    id: "nl_scholarship",
    name: "NL Scholarship (formerly Holland Scholarship)",
    provider: "Dutch Ministry of Education, Culture and Science & Dutch Research Universities",
    amount: "€5,000 to €15,000 financial contribution towards tuition fees",
    studyLevel: ["ug", "pg"],
    minMarks: 70,
    maxIncome: 99.0,
    categories: ["all"],
    eligibilityDesc: "Non-EEA students applying for a full-time Bachelor's or Master's program at participating Dutch universities who have never studied in the Netherlands before.",
    deadline: "May 1, 2027",
    badgeColor: "bg-orange-100 text-orange-900 border-orange-200",
    country: "Netherlands",
    type: "International",
    fundingType: "Partially Funded",
    focusType: "Merit Based",
    gender: "All",
    state: "All",
    description: "Financed by the Dutch Ministry of Education and over 30 Dutch research universities and universities of applied sciences, aimed at top international talent.",
    officialWebsite: "https://www.studyinnl.org",
    applicationStatus: "Open",
    requiredDocuments: [
      "Admission letter or application proof from participating Dutch institution",
      "Complete academic transcripts and degree certificates",
      "Curriculum Vitae and Motivation Letter outlining professional aspirations",
      "English proficiency certificate (IELTS 6.5+ or TOEFL iBT 90+)"
    ],
    selectionProcess: "Each Dutch university's central scholarship committee independently assesses and selects eligible applicants.",
    faqs: [
      { q: "Is the NL Scholarship awarded for all years of study?", a: "No, the scholarship is awarded for one academic year and received in the first year of studies." }
    ]
  },
  {
    id: "swiss_excellence",
    name: "Swiss Government Excellence Scholarships (FCS / ESKAS)",
    provider: "Federal Commission for Scholarships for Foreign Students, Switzerland",
    amount: "Fully Funded (Monthly stipend CHF 1,920, mandatory Swiss health insurance, airfare, housing allowance)",
    studyLevel: ["pg", "phd"],
    minMarks: 75,
    maxIncome: 99.0,
    categories: ["all"],
    eligibilityDesc: "Postgraduate researchers and PhD scholars in any discipline from over 180 countries applying to Swiss cantonal universities, ETH Zurich, EPFL, or research institutes.",
    deadline: "November 15, 2026",
    badgeColor: "bg-red-100 text-red-900 border-red-200",
    country: "Switzerland",
    type: "International",
    fundingType: "Fully Funded",
    focusType: "Merit Based",
    gender: "All",
    state: "All",
    description: "Aimed at young researchers abroad who have completed a master's degree or PhD to foster international exchange and research cooperation between Switzerland and over 180 other countries.",
    officialWebsite: "https://www.sbfi.admin.ch",
    applicationStatus: "Open",
    requiredDocuments: [
      "Official FCS application form with photograph",
      "Full Curriculum Vitae and list of academic publications",
      "Letter of admission / confirmation from a professor at a Swiss academic institution",
      "Research proposal (max 5 pages) and 2 confidential letters of recommendation"
    ],
    selectionProcess: "Pre-selection by Swiss diplomatic representation, followed by comprehensive assessment by Federal Commission for Scholarships.",
    faqs: [
      { q: "Can I apply without an academic host in Switzerland?", a: "No, you must have an academic host professor in Switzerland willing to supervise your research." }
    ]
  },
  {
    id: "gks_korea",
    name: "Global Korea Scholarship (GKS / KGSP)",
    provider: "National Institute for International Education (NIIED), Ministry of Education, South Korea",
    amount: "Fully Funded (100% tuition, KRW 1,000,000/month stipend, round-trip airfare, 1-year Korean language training, medical insurance)",
    studyLevel: ["ug", "pg", "phd"],
    minMarks: 80,
    maxIncome: 99.0,
    categories: ["all"],
    eligibilityDesc: "International students under 40 years old holding a minimum 80% or CGPA in top 20% of class, applying via Embassy or University track.",
    deadline: "March 31, 2027",
    badgeColor: "bg-indigo-100 text-indigo-900 border-indigo-200",
    country: "South Korea",
    type: "International",
    fundingType: "Fully Funded",
    focusType: "Merit Based",
    gender: "All",
    state: "All",
    description: "Designed to provide international students with opportunities to conduct advanced studies in higher educational institutions in the Republic of Korea, boosting mutual friendship.",
    officialWebsite: "https://www.studyinkorea.go.kr",
    applicationStatus: "Open",
    requiredDocuments: [
      "NIIED GKS Application Form & Personal Statement",
      "Statement of Purpose (Study Plan)",
      "Two letters of recommendation from academic referees",
      "Apostilled degree certificates and transcripts",
      "Medical assessment form"
    ],
    selectionProcess: "Round 1 (Embassy/University Selection), Round 2 (NIIED Selection Committee), Round 3 (University Admissions).",
    faqs: [
      { q: "Is Korean language knowledge required before applying?", a: "No, prior knowledge is not required. Selected scholars undertake a mandatory 1-year Korean language program in South Korea." }
    ]
  },
  {
    id: "swedish_institute",
    name: "Swedish Institute Scholarship for Global Professionals (SISGP)",
    provider: "Swedish Institute, Government of Sweden",
    amount: "Fully Funded (Full tuition fee covered directly to Swedish university, monthly living allowance SEK 12,000, travel grant SEK 15,000, insurance)",
    studyLevel: ["pg"],
    minMarks: 70,
    maxIncome: 99.0,
    categories: ["all"],
    eligibilityDesc: "Professionals from designated countries with at least 3,000 hours of demonstrated work experience, applying for eligible master's programs in Sweden.",
    deadline: "February 28, 2027",
    badgeColor: "bg-yellow-100 text-yellow-900 border-yellow-200",
    country: "Sweden",
    type: "International",
    fundingType: "Fully Funded",
    focusType: "Merit Based",
    gender: "All",
    state: "All",
    description: "Equips ambitious professionals with tools to contribute to the UN 2030 Agenda for Sustainable Development through Swedish higher education.",
    officialWebsite: "https://si.se/en/apply/scholarships",
    applicationStatus: "Open",
    requiredDocuments: [
      "Proof of admission from Universityadmissions.se",
      "Curriculum Vitae on official SI template",
      "Valid proof of work and leadership experience (minimum 3,000 hours)",
      "Two letters of reference on official SI template",
      "Copy of valid international passport"
    ],
    selectionProcess: "Evaluated based on academic qualifications, leadership track record, and relevance to UN Sustainable Development Goals.",
    faqs: [
      { q: "Can university internships count toward the 3,000 work hours?", a: "Yes, verified paid or unpaid internships and leadership experience count toward the requirement." }
    ]
  },
  {
    id: "russian_open_doors",
    name: "Open Doors: Russian Scholarship Project",
    provider: "Association of Global Universities & Ministry of Science and Higher Education, Russia",
    amount: "100% Free Tuition in top Russian universities + Monthly government scholarship allowance",
    studyLevel: ["pg", "phd"],
    minMarks: 60,
    maxIncome: 99.0,
    categories: ["all"],
    eligibilityDesc: "Bachelor's or Master's degree holders across all nations competing in an online international olympiad across STEM, Business, and Humanities tracks.",
    deadline: "December 10, 2026",
    badgeColor: "bg-red-100 text-red-900 border-red-200",
    country: "Russia",
    type: "International",
    fundingType: "Fully Funded",
    focusType: "Merit Based",
    gender: "All",
    state: "All",
    description: "International competition granting winners and runners-up free tuition at top Russian universities under Project 5-100 in English or Russian.",
    officialWebsite: "https://od.globaluni.ru/en",
    applicationStatus: "Open",
    requiredDocuments: [
      "Portfolio of academic achievements (publications, conference certificates, GPA)",
      "Bachelor's / Master's degree diploma or expected graduation certificate",
      "Passport scan and identity verification"
    ],
    selectionProcess: "Stage 1 (Portfolio assessment online) followed by Stage 2 (Timed proctored online test in chosen subject area).",
    faqs: [
      { q: "Can I study in English in Russia through Open Doors?", a: "Yes, dozens of top Russian universities offer full master's and PhD programs taught completely in English." }
    ]
  },
  {
    id: "chinese_csc",
    name: "Chinese Government Scholarship (CSC Scholarship)",
    provider: "China Scholarship Council (CSC), Ministry of Education, PR China",
    amount: "Fully Funded (Full tuition waiver, free university accommodation, comprehensive medical insurance, monthly stipend 3,000 to 3,500 RMB)",
    studyLevel: ["ug", "pg", "phd"],
    minMarks: 70,
    maxIncome: 99.0,
    categories: ["all"],
    eligibilityDesc: "Non-Chinese citizens in good health with high academic achievement applying for undergraduate, master's, or doctoral programs at designated Chinese universities.",
    deadline: "April 30, 2027",
    badgeColor: "bg-rose-100 text-rose-900 border-rose-200",
    country: "China",
    type: "International",
    fundingType: "Fully Funded",
    focusType: "Merit Based",
    gender: "All",
    state: "All",
    description: "Official Chinese government bilateral program established to mutual understanding, academic cooperation, and student exchange with nations worldwide.",
    officialWebsite: "https://www.campuschina.org",
    applicationStatus: "Open",
    requiredDocuments: [
      "CSC Application Form submitted through campuschina.org",
      "Notarized highest diploma and academic transcripts",
      "Study Plan or Research Proposal (minimum 800 words)",
      "Two letters of recommendation from professors or associate professors",
      "Foreigner Physical Examination Form"
    ],
    selectionProcess: "University preliminary review, CSC expert committee review, and final dispatch of official admission and visa notice (JW201).",
    faqs: [
      { q: "Is HSK Chinese test required for programs taught in English?", a: "No, programs taught in English require IELTS/TOEFL or English medium certificate instead of HSK." }
    ]
  },
  {
    id: "uae_khalifa",
    name: "Khalifa University Graduate Research Scholarship",
    provider: "Khalifa University of Science and Technology, Abu Dhabi, UAE",
    amount: "Fully Funded (100% tuition waiver, monthly stipend AED 4,000 to 8,000, medical insurance, flights, textbook allowance)",
    studyLevel: ["pg", "phd"],
    minMarks: 75,
    maxIncome: 99.0,
    categories: ["all"],
    eligibilityDesc: "Exceptional international students pursuing Master of Science or PhD in Engineering, AI, Computing, or Natural Sciences in Abu Dhabi.",
    deadline: "April 30, 2027",
    badgeColor: "bg-emerald-100 text-emerald-900 border-emerald-200",
    country: "United Arab Emirates",
    type: "International",
    fundingType: "Fully Funded",
    focusType: "Merit Based",
    gender: "All",
    state: "All",
    description: "Offers generous financial packages to support outstanding international students enrolled in high-impact graduate research degrees in the UAE capital.",
    officialWebsite: "https://www.ku.ac.ae",
    applicationStatus: "Open",
    requiredDocuments: [
      "Official bachelor's and master's transcripts with minimum CGPA 3.25/4.0",
      "GRE general test score report (minimum quantitative 155)",
      "English proficiency certificate (TOEFL iBT 91 or IELTS 6.5)",
      "Statement of Purpose and 2 professional reference letters"
    ],
    selectionProcess: "Departmental academic screening, technical interview by research faculty, and university scholarship award committee.",
    faqs: [
      { q: "Is student accommodation provided?", a: "Yes, free campus housing or a housing allowance is provided to all full-time sponsored graduate students." }
    ]
  },
  {
    id: "turkiye_burslari",
    name: "Türkiye Bursları Government Scholarships",
    provider: "Presidency for Turks Abroad and Related Communities (YTB), Govt of Turkey",
    amount: "Fully Funded (Full tuition waiver, monthly stipend, university placement, free accommodation, return flight tickets, 1-year Turkish language training)",
    studyLevel: ["ug", "pg", "phd"],
    minMarks: 70,
    maxIncome: 99.0,
    categories: ["all"],
    eligibilityDesc: "International students of all nationalities pursuing undergraduate, master's, or PhD programs in reputable Turkish universities.",
    deadline: "February 20, 2027",
    badgeColor: "bg-red-100 text-red-900 border-red-200",
    country: "Turkey",
    type: "International",
    fundingType: "Fully Funded",
    focusType: "Merit Based",
    gender: "All",
    state: "All",
    description: "A comprehensive, government-funded higher education scholarship program designed for outstanding international students to study in Turkey.",
    officialWebsite: "https://www.turkiyeburslari.gov.tr",
    applicationStatus: "Open",
    requiredDocuments: [
      "Valid National ID or Passport",
      "Diploma or temporary graduation certificate",
      "Academic transcripts showing cumulative GPA",
      "Letter of intent detailing academic ambitions in Turkey",
      "Academic reference letters"
    ],
    selectionProcess: "Initial academic screening (GPA, national exam scores) followed by in-person interview at Turkish diplomatic missions.",
    faqs: [
      { q: "Do I need to apply to Turkish universities separately?", a: "No, Türkiye Bursları provides both scholarship funding and university department placement in one application." }
    ]
  },
  {
    id: "stipendium_hungaricum",
    name: "Stipendium Hungaricum Scholarship Programme",
    provider: "Tempus Public Foundation & Ministry of Foreign Affairs and Trade, Hungary",
    amount: "Fully Funded (Tuition-free education, monthly stipend HUF 43,700 to 140,000, free dormitory place or HUF 40,000 housing grant, medical insurance)",
    studyLevel: ["ug", "pg", "phd"],
    minMarks: 65,
    maxIncome: 99.0,
    categories: ["all"],
    eligibilityDesc: "Students nominated by sending partner authorities (including Ministry of Education, India) applying for Bachelor, Master, or Doctoral degrees in Hungary.",
    deadline: "January 15, 2027",
    badgeColor: "bg-green-100 text-green-900 border-green-200",
    country: "Hungary",
    type: "International",
    fundingType: "Fully Funded",
    focusType: "Merit Based",
    gender: "All",
    state: "All",
    description: "Hungarian Government's flagship higher education initiative offering over 800 English-taught degree programs across all study levels.",
    officialWebsite: "https://stipendiumhungaricum.hu",
    applicationStatus: "Open",
    requiredDocuments: [
      "Online application form via DreamApply system",
      "Motivation letter and proof of language proficiency in English",
      "School certificates and official translations",
      "Medical certificate of satisfactory health condition",
      "Passport scan and nomination by Indian sending partner"
    ],
    selectionProcess: "Partner country nomination, institutional online entrance examination/interview, and final Tempus Public Foundation Board award.",
    faqs: [
      { q: "Are courses taught in English in Hungary?", a: "Yes, vast majority of scholarship quotas are allocated for programs taught 100% in English." }
    ]
  },
  {
    id: "nawa_banach_poland",
    name: "Stefan Banach Scholarship Programme",
    provider: "NAWA - Polish National Agency for Academic Exchange, Govt of Poland",
    amount: "Exemption from tuition fees at Polish public universities + PLN 1,700/month living allowance",
    studyLevel: ["pg"],
    minMarks: 65,
    maxIncome: 99.0,
    categories: ["all"],
    eligibilityDesc: "Graduates of undergraduate studies pursuing full-time Master's degrees in engineering, technical sciences, agricultural sciences, or natural sciences in Poland.",
    deadline: "March 31, 2027",
    badgeColor: "bg-rose-100 text-rose-900 border-rose-200",
    country: "Poland",
    type: "International",
    fundingType: "Fully Funded",
    focusType: "Merit Based",
    gender: "All",
    state: "All",
    description: "Joint initiative of the Ministry of Foreign Affairs and NAWA promoting socio-economic growth and academic exchange in STEM disciplines in Poland.",
    officialWebsite: "https://nawa.gov.pl/en",
    applicationStatus: "Open",
    requiredDocuments: [
      "Bachelor's degree diploma with transcript of grades",
      "Proof of English proficiency at minimum B2 level",
      "Curriculum Vitae detailing research projects or technical experience",
      "Passport identification document"
    ],
    selectionProcess: "Formal administrative check by NAWA, followed by substantive evaluation by the selection committee.",
    faqs: [
      { q: "Can I take preparatory Polish language classes?", a: "Yes, the scholarship includes a preparatory Polish language and culture course prior to starting studies." }
    ]
  },
  {
    id: "carolina_spain",
    name: "Fundación Carolina Postgraduate Scholarships",
    provider: "Fundación Carolina & Spanish Agency for International Development Cooperation (AECID)",
    amount: "100% Tuition fee coverage, roundtrip airfare, medical insurance, and monthly living allowance in Spain",
    studyLevel: ["pg", "phd"],
    minMarks: 70,
    maxIncome: 99.0,
    categories: ["all"],
    eligibilityDesc: "Meritorious university graduates from international partner countries pursuing master's or doctoral specializations in Spanish universities.",
    deadline: "March 15, 2027",
    badgeColor: "bg-amber-100 text-amber-900 border-amber-200",
    country: "Spain",
    type: "International",
    fundingType: "Fully Funded",
    focusType: "Merit Based",
    gender: "All",
    state: "All",
    description: "Promotes cultural relations, educational cooperations, and scientific exchange between Spain and the international community across sustainable development goals.",
    officialWebsite: "https://www.fundacioncarolina.es",
    applicationStatus: "Open",
    requiredDocuments: [
      "Certified university degree certificate and academic grade sheet",
      "Curriculum Vitae detailing academic and professional honors",
      "Spanish / English language certificate according to program specifications",
      "Passport identification"
    ],
    selectionProcess: "Joint academic appraisal with partner Spanish universities and final review by the Fundación Carolina board.",
    faqs: [
      { q: "Are programs available in English in Spain?", a: "Yes, many postgraduate programs in business, engineering, and international law are taught in English." }
    ]
  },
  {
    id: "austria_ernst_mach",
    name: "Ernst Mach Grant for International Students",
    provider: "OeAD - Austrian Agency for Education and Internationalisation & Federal Ministry of Education",
    amount: "Monthly grant rate €1,250 + accommodation assistance + health insurance",
    studyLevel: ["ug", "pg", "phd"],
    minMarks: 70,
    maxIncome: 99.0,
    categories: ["all"],
    eligibilityDesc: "Students and young researchers in Natural Sciences, Technical Sciences, Human Medicine, Health Sciences, Agricultural Sciences, or Social Sciences studying in Austria.",
    deadline: "March 1, 2027",
    badgeColor: "bg-red-100 text-red-900 border-red-200",
    country: "Austria",
    type: "International",
    fundingType: "Fully Funded",
    focusType: "Merit Based",
    gender: "All",
    state: "All",
    description: "Financed by the Austrian Federal Ministry of Education, Science and Research to support international students and researchers conducting studies in Austria.",
    officialWebsite: "https://oead.at/en",
    applicationStatus: "Open",
    requiredDocuments: [
      "Online application with CV and study plan",
      "Two letters of recommendation by university lecturers",
      "Written confirmation from an Austrian university acknowledging admission or research supervision",
      "Passport copy"
    ],
    selectionProcess: "Expert board evaluation based on research proposal quality and academic credentials.",
    faqs: [
      { q: "What is the age limit for the Ernst Mach grant?", a: "Applicants must not be older than 35 years at the start of the study period." }
    ]
  },
  {
    id: "malaysia_mtcp",
    name: "Malaysian Technical Cooperation Programme (MTCP) Scholarship",
    provider: "Ministry of Higher Education (MOHE), Government of Malaysia",
    amount: "Fully Funded (Full tuition fee, monthly living allowance RM 3,500, book & travel allowance, medical insurance)",
    studyLevel: ["pg", "phd"],
    minMarks: 70,
    maxIncome: 99.0,
    categories: ["all"],
    eligibilityDesc: "International postgraduate candidates under 45 years with a minimum second class upper honours or CGPA 3.5 pursuing Master's or PhD in designated Malaysian public universities.",
    deadline: "June 30, 2027",
    badgeColor: "bg-blue-100 text-blue-900 border-blue-200",
    country: "Malaysia",
    type: "International",
    fundingType: "Fully Funded",
    focusType: "Merit Based",
    gender: "All",
    state: "All",
    description: "Established under the South-South technical cooperation framework to share development experiences and provide human capital development to partner developing nations.",
    officialWebsite: "https://biasiswa.mohe.gov.my",
    applicationStatus: "Open",
    requiredDocuments: [
      "Official application form and offer letter from recognized Malaysian public university",
      "Certified academic transcripts and degree certificates",
      "Curriculum Vitae and Statement of Intent (minimum 1,000 words)",
      "Two recommendation letters and English proficiency test certificate (IELTS 6.0+)"
    ],
    selectionProcess: "Joint committee evaluation by Ministry of Foreign Affairs (MFA) and Ministry of Higher Education (MOHE).",
    faqs: [
      { q: "Which universities are participating in Malaysia?", a: "Top research universities including Universiti Malaya (UM), Universiti Putra Malaysia (UPM), and Universiti Teknologi Malaysia (UTM)." }
    ]
  }
];

// Comprehensive Global List of All Major Study Destinations & Recognized World Countries
export const ALL_WORLD_COUNTRIES: string[] = [
  "India",
  "United States",
  "United Kingdom",
  "Canada",
  "Australia",
  "Germany",
  "France",
  "Ireland",
  "New Zealand",
  "Italy",
  "Netherlands",
  "Switzerland",
  "Sweden",
  "Singapore",
  "Japan",
  "South Korea",
  "Russia",
  "China",
  "United Arab Emirates",
  "Spain",
  "Austria",
  "Norway",
  "Denmark",
  "Finland",
  "Poland",
  "Hungary",
  "Turkey",
  "Malaysia",
  "Belgium",
  "Portugal",
  "Czech Republic",
  "Greece",
  "Saudi Arabia",
  "Taiwan",
  "Hong Kong",
  "South Africa",
  "Brazil",
  "Mexico",
  "Egypt",
  "Argentina",
  "Armenia",
  "Azerbaijan",
  "Bahrain",
  "Bangladesh",
  "Belarus",
  "Bhutan",
  "Chile",
  "Colombia",
  "Croatia",
  "Cyprus",
  "Estonia",
  "Georgia",
  "Iceland",
  "Indonesia",
  "Iran",
  "Israel",
  "Jordan",
  "Kazakhstan",
  "Kenya",
  "Kuwait",
  "Kyrgyzstan",
  "Latvia",
  "Lithuania",
  "Luxembourg",
  "Maldives",
  "Malta",
  "Mauritius",
  "Nepal",
  "Nigeria",
  "Oman",
  "Pakistan",
  "Philippines",
  "Qatar",
  "Romania",
  "Serbia",
  "Slovakia",
  "Slovenia",
  "Sri Lanka",
  "Thailand",
  "Ukraine",
  "Uzbekistan",
  "Vietnam"
];

// Helper to get all countries for dropdowns
export function getUniqueScholarshipCountries(): string[] {
  // Combine all world countries and active scholarship countries, ensuring India is always top
  const set = new Set<string>(ALL_WORLD_COUNTRIES);
  SCHOLARSHIPS_DATA.forEach(s => set.add(s.country));
  
  const list = Array.from(set);
  return list.sort((a, b) => {
    if (a === "India") return -1;
    if (b === "India") return 1;
    return a.localeCompare(b);
  });
}

// All 28 Indian States & 8 Union Territories
export const ALL_INDIAN_STATES: string[] = [
  "Andaman and Nicobar Islands",
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chandigarh",
  "Chhattisgarh",
  "Dadra and Nagar Haveli and Daman and Diu",
  "Delhi",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jammu and Kashmir",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Ladakh",
  "Lakshadweep",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Puducherry",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal"
];
