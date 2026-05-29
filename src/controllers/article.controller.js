'use strict';

const Article = require('../models/Article');
const Category = require('../models/Category');
const { success, created, error, paginated } = require('../utils/response');

async function createArticle(req, res, next) {
  try {
    const { title, content, excerpt, category, tags, status, seo, featuredImage, scheduledFor } = req.body;
    const article = await Article.create({
      title, content, excerpt, category, tags, status: status || 'draft',
      seo, featuredImage, scheduledFor, author: req.user._id,
    });
    if (status === 'published' && category) {
      await Category.findByIdAndUpdate(category, { $inc: { articleCount: 1 } });
    }
    await article.populate('author', 'displayName avatarUrl');
    return created(res, article, 'Article created.');
  } catch (err) { next(err); }
}

async function getArticle(req, res, next) {
  try {
    const article = await Article.findOne({ slug: req.params.slug, isDeleted: false })
      .populate('author', 'displayName avatarUrl bio socialLinks')
      .populate('category', 'name slug')
      .populate('editedBy', 'displayName');

    if (!article) return error(res, 'Article not found.', 404);
    if (article.status !== 'published' && req.user?.role === 'writer' && !article.author._id.equals(req.user._id)) {
      return error(res, 'Article not found.', 404);
    }

    if (article.status === 'published') {
      await Article.findByIdAndUpdate(article._id, { $inc: { viewCount: 1 } });
    }
    return success(res, article);
  } catch (err) { next(err); }
}

async function listArticles(req, res, next) {
  try {
    const { category, tag, author, status = 'published', search, page = 1, limit = 10 } = req.query;
    const filter = { isDeleted: false };

    if (!['editor', 'admin'].includes(req.user?.role)) filter.status = 'published';
    else if (status) filter.status = status;

    if (category) filter.category = category;
    if (tag) filter.tags = tag.toLowerCase();
    if (author) filter.author = author;
    if (search) filter.$text = { $search: search };

    const lim = Math.min(parseInt(limit) || 10, 50);
    const skip = (parseInt(page) - 1) * lim;

    const [articles, total] = await Promise.all([
      Article.find(filter)
        .populate('author', 'displayName avatarUrl')
        .populate('category', 'name slug')
        .select('title slug excerpt featuredImage status publishedAt readTimeMinutes viewCount tags')
        .sort({ publishedAt: -1, createdAt: -1 })
        .skip(skip)
        .limit(lim),
      Article.countDocuments(filter),
    ]);

    return paginated(res, articles, { page: parseInt(page), limit: lim, total, pages: Math.ceil(total / lim) });
  } catch (err) { next(err); }
}

async function updateArticle(req, res, next) {
  try {
    const article = await Article.findOne({ _id: req.params.id, isDeleted: false });
    if (!article) return error(res, 'Article not found.', 404);

    const isOwner = article.author.equals(req.user._id);
    const isEditorOrAdmin = ['editor', 'admin'].includes(req.user.role);
    if (!isOwner && !isEditorOrAdmin) return error(res, 'Access denied.', 403);

    const { title, content, excerpt, category, tags, status, seo, featuredImage, editNotes } = req.body;
    const wasPublished = article.status === 'published';

    Object.assign(article, {
      ...(title && { title }),
      ...(content && { content }),
      ...(excerpt !== undefined && { excerpt }),
      ...(category && { category }),
      ...(tags && { tags }),
      ...(status && { status }),
      ...(seo && { seo }),
      ...(featuredImage && { featuredImage }),
      ...(editNotes && { editNotes }),
    });

    if (!isOwner && isEditorOrAdmin) article.editedBy = req.user._id;
    await article.save();

    if (!wasPublished && article.status === 'published' && article.category) {
      await Category.findByIdAndUpdate(article.category, { $inc: { articleCount: 1 } });
    }

    return success(res, article, 'Article updated.');
  } catch (err) { next(err); }
}

async function deleteArticle(req, res, next) {
  try {
    const article = await Article.findOneAndUpdate(
      { _id: req.params.id, isDeleted: false },
      { isDeleted: true },
      { new: true }
    );
    if (!article) return error(res, 'Article not found.', 404);
    return success(res, {}, 'Article deleted.');
  } catch (err) { next(err); }
}

async function submitForReview(req, res, next) {
  try {
    const article = await Article.findOne({ _id: req.params.id, author: req.user._id, isDeleted: false });
    if (!article) return error(res, 'Article not found.', 404);
    if (article.status !== 'draft') return error(res, 'Only drafts can be submitted for review.', 400);
    article.status = 'in_review';
    await article.save();
    return success(res, article, 'Article submitted for editorial review.');
  } catch (err) { next(err); }
}

module.exports = { createArticle, getArticle, listArticles, updateArticle, deleteArticle, submitForReview };
