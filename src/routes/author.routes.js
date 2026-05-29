'use strict';

const router = require('express').Router();
const User = require('../models/User');
const Article = require('../models/Article');
const { authenticate, requireRole } = require('../middleware/auth.middleware');
const { success, error } = require('../utils/response');

router.get('/', async (req, res, next) => {
  try {
    const authors = await User.find({ isActive: true }).select('displayName avatarUrl bio socialLinks role createdAt');
    return success(res, authors);
  } catch (err) { next(err); }
});

router.get('/:id', async (req, res, next) => {
  try {
    const author = await User.findById(req.params.id).select('displayName avatarUrl bio socialLinks role createdAt');
    if (!author) return error(res, 'Author not found.', 404);
    const articles = await Article.find({ author: req.params.id, status: 'published', isDeleted: false })
      .select('title slug excerpt featuredImage publishedAt readTimeMinutes viewCount')
      .sort({ publishedAt: -1 })
      .limit(10);
    return success(res, { author, articles });
  } catch (err) { next(err); }
});

router.patch('/me', authenticate, async (req, res, next) => {
  try {
    const allowed = ['displayName', 'bio', 'avatarUrl', 'socialLinks'];
    const updates = {};
    for (const key of allowed) {
      if (req.body[key] !== undefined) updates[key] = req.body[key];
    }
    const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true }).select('-passwordHash');
    return success(res, user, 'Profile updated.');
  } catch (err) { next(err); }
});

module.exports = router;
