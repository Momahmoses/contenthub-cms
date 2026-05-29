'use strict';

const router = require('express').Router();
const ctrl = require('../controllers/article.controller');
const { authenticate, requireRole, optionalAuth } = require('../middleware/auth.middleware');

router.get('/', optionalAuth, ctrl.listArticles);
router.get('/:slug', optionalAuth, ctrl.getArticle);
router.post('/', authenticate, ctrl.createArticle);
router.patch('/:id', authenticate, ctrl.updateArticle);
router.delete('/:id', authenticate, requireRole('editor', 'admin'), ctrl.deleteArticle);
router.post('/:id/submit', authenticate, ctrl.submitForReview);

module.exports = router;
