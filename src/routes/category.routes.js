'use strict';

const router = require('express').Router();
const Category = require('../models/Category');
const { authenticate, requireRole } = require('../middleware/auth.middleware');
const { success, created, error } = require('../utils/response');

router.get('/', async (req, res, next) => {
  try {
    const cats = await Category.find({ isActive: true }).populate('parentCategory', 'name slug').sort('name');
    return success(res, cats);
  } catch (err) { next(err); }
});

router.post('/', authenticate, requireRole('editor', 'admin'), async (req, res, next) => {
  try {
    const { name, description, parentCategory, coverImage } = req.body;
    if (!name) return error(res, 'Name is required.', 400);
    const cat = await Category.create({ name, description, parentCategory, coverImage });
    return created(res, cat);
  } catch (err) { next(err); }
});

router.patch('/:id', authenticate, requireRole('admin'), async (req, res, next) => {
  try {
    const cat = await Category.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!cat) return error(res, 'Category not found.', 404);
    return success(res, cat, 'Category updated.');
  } catch (err) { next(err); }
});

module.exports = router;
