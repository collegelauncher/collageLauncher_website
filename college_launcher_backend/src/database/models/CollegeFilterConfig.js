const mongoose = require('mongoose')
const { Schema } = mongoose

const collegeFilterConfigSchema = new Schema({
  key: { type: String, required: true, unique: true, default: 'college_filters' },
  studyModes: [String],
  studyModesHome: [String],
  streams: [String],
  courses: [String],
  specializations: [String],
  countries: [String],
  states: [String],
  stateDistricts: { type: Schema.Types.Mixed, default: {} },
  feePresets: [{
    label: String,
    value: String
  }],
  feesHome: [String],
  exams: [String],
  instituteTypes: [String],
  accreditations: [String]
}, { timestamps: true })

const CollegeFilterConfig = mongoose.model('CollegeFilterConfig', collegeFilterConfigSchema)
module.exports = CollegeFilterConfig
