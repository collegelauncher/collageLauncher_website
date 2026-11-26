const mongoose = require('mongoose')
const { Schema } = mongoose

const generalSettingsSchema = new Schema({
  key:          { type: String, required: true, unique: true, default: 'general' },
  platformName: { type: String, default: 'CollegeLauncher' },
  tagline:      String,
  logo:         String,
  favicon:      String,
  supportEmail: String,
  supportPhone: String,
  address:      Schema.Types.Mixed,
  timezone:     { type: String, default: 'Asia/Kolkata' },
  language:     { type: String, default: 'en' },
  currency:     { type: String, default: 'INR' },
  heroTopAdImg:            { type: String, default: '' },
  heroTopAdUrl:            { type: String, default: '/colleges' },
  homeHorizontalAdImg:     { type: String, default: '/ads_banner.jpg' },
  homeHorizontalAdUrl:     { type: String, default: '/colleges' },
  homeHorizontalAdImg2:    { type: String, default: '/ads_banner.jpg' },
  homeHorizontalAdUrl2:    { type: String, default: '/colleges' },
  homeSidebarAdImg:        { type: String, default: '/right_ads.jpg' },
  homeSidebarAdUrl:        { type: String, default: '/apply' },
  collegeHorizontalAdImg:  { type: String, default: '/ads_banner.jpg' },
  collegeHorizontalAdUrl:  { type: String, default: '/contact' },
  collegeSidebarAdImg:     { type: String, default: '/right_ads.jpg' },
  collegeSidebarAdUrl:     { type: String, default: '/apply' }
}, { timestamps: true })

const GeneralSettings = mongoose.model('GeneralSettings', generalSettingsSchema)
module.exports = GeneralSettings
