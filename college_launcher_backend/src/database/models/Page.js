const mongoose = require('mongoose')
const { Schema } = mongoose

const pageSchema = new Schema({
  title:     { type: String, required: true, trim: true },
  slug:      { type: String, required: true, unique: true },
  content:   { type: String, required: true },
  status:    { type: String, enum: ['draft','published','archived'], default: 'draft' },
  seo: {
    metaTitle:       String,
    metaDescription: String
  },
  isDeleted: { type: Boolean, default: false }
}, { timestamps: true })

pageSchema.index({ slug: 1 }, { unique: true })

const Page = mongoose.model('Page', pageSchema)
module.exports = Page
