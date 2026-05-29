'use strict';

const mongoose = require('mongoose');
const slugify = require('slug');

const articleSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 200 },
  slug: { type: String, unique: true, index: true },
  content: { type: String, required: true },
  excerpt: { type: String, maxlength: 500 },
  featuredImage: {
    url: String,
    caption: String,
    altText: String,
  },
  author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', index: true },
  tags: [{ type: String, lowercase: true, trim: true }],
  status: {
    type: String,
    enum: ['draft', 'in_review', 'scheduled', 'published', 'archived'],
    default: 'draft',
    index: true,
  },
  publishedAt: { type: Date, index: true },
  scheduledFor: Date,
  seo: {
    metaTitle: { type: String, maxlength: 60 },
    metaDescription: { type: String, maxlength: 160 },
    canonicalUrl: String,
    noIndex: { type: Boolean, default: false },
  },
  readTimeMinutes: { type: Number, default: 0 },
  viewCount: { type: Number, default: 0 },
  isDeleted: { type: Boolean, default: false },
  editedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  editNotes: String,
}, { timestamps: true });

articleSchema.pre('save', function (next) {
  if (this.isModified('title') && !this.slug) {
    this.slug = slugify(this.title, { lower: true });
  }
  if (this.isModified('content')) {
    const wordCount = this.content.trim().split(/\s+/).length;
    this.readTimeMinutes = Math.ceil(wordCount / 200);
  }
  if (this.isModified('status') && this.status === 'published' && !this.publishedAt) {
    this.publishedAt = new Date();
  }
  next();
});

articleSchema.index({ tags: 1 });
articleSchema.index({ status: 1, publishedAt: -1 });
articleSchema.index({ title: 'text', content: 'text', excerpt: 'text' });

module.exports = mongoose.model('Article', articleSchema);
