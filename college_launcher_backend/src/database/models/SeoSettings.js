const mongoose = require('mongoose')
const { Schema } = mongoose

const seoSettingsSchema = new Schema({
  key:                  { type: String, required: true, unique: true, default: 'seo' },
  googleAnalyticsId:    String,
  googleSearchConsole:  String,
  sitemapEnabled:       { type: Boolean, default: true },
  robotsTxt:            String,
  defaultMetaTitle:     String,
  defaultMetaDescription: String,
  defaultMetaKeywords:  [String],
  socialMediaImage:     String
}, { timestamps: true })

const SeoSettings = mongoose.model('SeoSettings', seoSettingsSchema)
module.exports = SeoSettings
