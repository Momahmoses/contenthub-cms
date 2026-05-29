'use strict';

const router = require('express').Router();
const MediaAsset = require('../models/MediaAsset');
const { authenticate } = require('../middleware/auth.middleware');
const { success, created, error, paginated } = require('../utils/response');

router.get('/', authenticate, async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = 24;
    const skip = (page - 1) * limit;
    const filter = {};
    if (req.user.role === 'writer') filter.uploadedBy = req.user._id;
    const [assets, total] = await Promise.all([
      MediaAsset.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
      MediaAsset.countDocuments(filter),
    ]);
    return paginated(res, assets, { page, limit, total });
  } catch (err) { next(err); }
});

router.post('/', authenticate, async (req, res, next) => {
  try {
    const { filename, url, mimeType, sizeBytes, dimensions, altText, caption, tags } = req.body;
    if (!filename || !url) return error(res, 'filename and url are required.', 400);
    const asset = await MediaAsset.create({
      uploadedBy: req.user._id, filename, url, mimeType, sizeBytes, dimensions, altText, caption, tags,
    });
    return created(res, asset, 'Media asset registered.');
  } catch (err) { next(err); }
});

router.delete('/:id', authenticate, async (req, res, next) => {
  try {
    const filter = { _id: req.params.id };
    if (req.user.role !== 'admin') filter.uploadedBy = req.user._id;
    const asset = await MediaAsset.findOneAndDelete(filter);
    if (!asset) return error(res, 'Asset not found.', 404);
    return success(res, {}, 'Asset deleted.');
  } catch (err) { next(err); }
});

module.exports = router;
