/**
 * News Module
 * 
 * Handles news/blog functionality including CRUD, likes, views, comments, and approval workflow.
 * Business domain module for content management features.
 * 
 * Public Interface: Exports news and comment service functions and routes.
 */

const newsController = require('./controllers/newsController');
const commentController = require('./controllers/commentController');
const NewsService = require('./services/newsService');
const CommentService = require('./services/commentService');

// Routes
const newsRoutes = require('./routes/newsRoutes');

module.exports = {
  // News operations
  getAllNews: NewsService.getAllNews,
  getNewsById: NewsService.getNewsById,
  likeNews: NewsService.likeNews,
  unlikeNews: NewsService.unlikeNews,
  recordView: NewsService.recordView,
  approveNews: NewsService.approveNews,
  deleteNews: NewsService.deleteNews,
  
  // Comment operations
  getCommentsByNewsId: CommentService.getCommentsByNewsId,
  createComment: CommentService.createComment,
  deleteComment: CommentService.deleteComment,
  deleteCommentAdmin: CommentService.deleteCommentAdmin,
  
  // Routes for server.js registration
  routes: newsRoutes,
};

