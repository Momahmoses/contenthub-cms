'use strict';

const mongoose = require('mongoose');

const mediaAssetSchema = new mongoose.Schema({
  uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  filename: { type: String, required: true },
  url: { type: String, required: true },
  mimeType: String,
  sizeBytes: Number,
  dimensions: { width: Number, height: Number },
  altText: String,
  caption: String,
  tags: [String],
  usageCount: { type: Number, default: 0 },
}, { timestamps: true });

mediaAssetSchema.index({ uploadedBy: 1, createdAt: -1 });

module.exports = mongoose.model('MediaAsset', mediaAssetSchema);
