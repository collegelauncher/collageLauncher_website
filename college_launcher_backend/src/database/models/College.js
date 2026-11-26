const mongoose = require('mongoose')
const { Schema } = mongoose

// ─── Sub-schemas ──────────────────────────────────────────────────────────────

const courseSchema = new Schema({
  name:          { type: String, required: true },
  duration:      String,
  fees:          Number,
  minFees:       Number,
  maxFees:       Number,
  seats:         Number,
  eligibility:   String,
  mode:          { type: String, enum: ['full_time', 'part_time', 'distance', 'online'] },
  entranceExams: [String],
  specializations: [String],
  studyMode:     String,  // e.g. "Regular", "Distance"
  highlights:    [String]
}, { _id: true })

const eventSchema = new Schema({
  course:  String,
  title:   String,
  date:    String,
  status:  { type: String, enum: ['upcoming', 'expired'], default: 'upcoming' },
  isConfirmed: { type: Boolean, default: false }
}, { _id: true })

const cutoffRowSchema = new Schema({
  programName:  String,
  openingRank:  Number,
  closingRank:  Number,
  category:     String,
  year:         Number,
  exam:         String   // JEE Advanced, GATE, CAT, etc.
}, { _id: true })

const placementStatSchema = new Schema({
  year:        Number,
  level:       String, // UG, PG
  highestPackage: Number,
  averagePackage: Number,
  medianPackage:  Number,
  totalStudents:  Number,
  studentsPlaced: Number,
  companiesVisited: Number,
  offersTotal:  Number,
  placementPercentage: Number
}, { _id: true })

const internshipStatSchema = new Schema({
  totalStudents:      Number,
  studentsRegistered: Number,
  companiesParticipated: Number,
  highestStipend:     Number,
  averageStipend:     Number
}, { _id: true })

const reviewSchema = new Schema({
  reviewerName:  String,
  course:        String,
  batch:         String,
  rating:        { type: Number, min: 1, max: 5 },
  infraRating:   Number,
  facultyRating: Number,
  placementRating: Number,
  hostelRating:  Number,
  comment:       String,
  isVerified:    { type: Boolean, default: false },
  date:          Date
}, { _id: true })

const faqSchema = new Schema({
  question: String,
  answer:   String
}, { _id: true })

const galleryImageSchema = new Schema({
  url:     String,
  caption: String,
  type:    { type: String, enum: ['campus', 'hostel', 'sports', 'lab', 'library', 'other'], default: 'campus' }
}, { _id: true })

const newsUpdateSchema = new Schema({
  title:   String,
  content: String,
  date:    Date,
  isPinned: { type: Boolean, default: false }
}, { _id: true })

const scholarshipSchema = new Schema({
  name:        String,
  description: String,
  amount:      Number,
  eligibility: String,
  deadline:    Date
}, { _id: true })

const rankingSchema = new Schema({
  body:   String, // NIRF, QS, THE, etc.
  rank:   Number,
  year:   Number,
  category: String // Overall, Engineering, Management, etc.
}, { _id: true })

const specialtySchema = new Schema({
  icon:        String,  // emoji or icon key
  label:       String,  // e.g. "Rankings"
  title:       String,  // e.g. "National Top Ranking"
  description: String
}, { _id: true })

const scheduleRowSchema = new Schema({
  event: String,
  date:  String
}, { _id: true })

const scheduleSchema = new Schema({
  examName: String,  // GATE, CAT, JEE Advanced, etc.
  rows:     [scheduleRowSchema]
}, { _id: true })

// ─── Main College Schema ──────────────────────────────────────────────────────

const collegeSchema = new Schema({

  // ── Basic Info ────────────────────────────────────────────────────────────
  name:                 { type: String, required: true, trim: true },
  slug:                 { type: String, trim: true, lowercase: true },
  email:                String,
  phone:                String,
  website:              String,
  logo:                 String,
  brochureUrl:          { type: String, default: "" },
  bannerImage:          String,
  description:          String,
  category:             String,
  type:                 { type: String, enum: ['government', 'private', 'deemed', 'autonomous', 'central'] },
  establishedYear:      Number,
  affiliatedUniversity: String,
  accreditation:        [String],      // NAAC, UGC, AICTE, etc.
  approvedBy:           [String],      // UGC, AICTE, etc.
  genderAccepted:       { type: String, enum: ['coed', 'boys_only', 'girls_only'], default: 'coed' },
  campusSize:           String,        // e.g. "630 Acres"
  totalFaculty:         Number,
  totalStudents:        Number,
  hostelAvailable:      { type: Boolean, default: false },
  entranceExamsAccepted: [String],     // JEE Main, GATE, CAT, etc.

  // ── Location ──────────────────────────────────────────────────────────────
  location: {
    street:  String,
    city:    { type: String },
    state:   { type: String },
    country: { type: String, default: 'India' },
    pincode: String,
    coordinates: { lat: Number, lng: Number }
  },

  // ── Rankings ──────────────────────────────────────────────────────────────
  ranking:     Number,       // Overall ranking (primary display)
  nirfRanking: Number,
  nirfYear:    Number,
  rankings:    [rankingSchema],  // All rankings (NIRF, QS, THE, etc.)

  // ── Courses ───────────────────────────────────────────────────────────────
  courses: [courseSchema],

  // ── Facilities ────────────────────────────────────────────────────────────
  facilities: [String],   // Library, Hostel, Sports, etc.

  // ── Placement ─────────────────────────────────────────────────────────────
  placementPercentage:  Number,
  averagePackage:       Number,
  medianPackage:        Number,
  highestPackage:       Number,
  topRecruiters:        [String],
  placementStats:       [placementStatSchema],
  internshipStats:      internshipStatSchema,

  // ── Fees ──────────────────────────────────────────────────────────────────
  avgFeePerYear:        Number,    // primary display fee (e.g. 1.12 L/yr)

  // ── Specialties (USPs shown on detail page) ──────────────────────────────
  specialties: [specialtySchema],

  // ── Admission / Cutoffs ──────────────────────────────────────────────────
  cutoffs:  [cutoffRowSchema],
  applicationProcess: [String],   // Ordered steps

  // ── Events / Dates ────────────────────────────────────────────────────────
  events: [eventSchema],
  schedules: [scheduleSchema],    // GATE Schedule, CAT Schedule, etc.

  // ── Gallery ───────────────────────────────────────────────────────────────
  gallery: [galleryImageSchema],

  // ── Reviews ───────────────────────────────────────────────────────────────
  reviews:           [reviewSchema],
  overallRating:     Number,
  infraRating:       Number,
  facultyRating:     Number,
  placementRating:   Number,
  hostelRating:      Number,

  // ── FAQs ─────────────────────────────────────────────────────────────────
  faqs: [faqSchema],

  // ── News & Updates ───────────────────────────────────────────────────────
  newsUpdates: [newsUpdateSchema],

  // ── Scholarships ─────────────────────────────────────────────────────────
  scholarships: [scholarshipSchema],

  // ── Alumni ───────────────────────────────────────────────────────────────
  notableAlumni: [String],

  // ── Status / Admin ────────────────────────────────────────────────────────
  status:            { type: String, enum: ['pending', 'approved', 'rejected', 'suspended'], default: 'pending' },
  isVerified:        { type: Boolean, default: false },
  approvedByUser:    { type: Schema.Types.ObjectId, ref: 'User' },
  approvedAt:        Date,
  rejectedReason:    String,
  contractStartDate: Date,
  contractEndDate:   Date,
  billingCycle:      { type: String, enum: ['monthly', 'quarterly', 'half_yearly', 'yearly'] },
  listingFee:        Number,
  createdBy:         { type: Schema.Types.ObjectId, ref: 'User', required: true },
  isDeleted:         { type: Boolean, default: false },
  deletedAt:         Date

}, { timestamps: true })

// Indexes
collegeSchema.index({ status: 1 })
collegeSchema.index({ isDeleted: 1 })
collegeSchema.index({ slug: 1 })
collegeSchema.index({ 'location.city': 1 })
collegeSchema.index({ 'location.state': 1 })
collegeSchema.index({ createdBy: 1 })

const College = mongoose.model('College', collegeSchema)
module.exports = College
