const mongoose = require('mongoose')
const { Schema } = mongoose

const blogSchema = new Schema({
  title:         { type: String, required: true, trim: true },
  slug:          { type: String, required: true, unique: true },
  content:       { type: String, required: true },
  excerpt:       String,
  featuredImage: String,
  category:      String,
  tags:          [String],
  author:        { type: Schema.Types.ObjectId, ref: 'User', required: true },
  status:        { type: String, enum: ['draft','published','archived'], default: 'draft' },
  publishedAt:   Date,
  seo: {
    metaTitle:       String,
    metaDescription: String,
    metaKeywords:    [String]
  },
  views:     { type: Number, default: 0 },
  isDeleted: { type: Boolean, default: false }
}, { timestamps: true })

blogSchema.index({ slug: 1 }, { unique: true })
blogSchema.index({ status: 1 })
blogSchema.index({ author: 1 })

const Blog = mongoose.model('Blog', blogSchema)
module.exports = Blog
