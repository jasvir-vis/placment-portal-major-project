const express = require('express');
const router = express.Router();

const {
  createNotification,
  getNotifications,
  getNotificationById,
  updateNotification,
  deleteNotification,
  markAsRead,
  getUnreadCount,
  getAllNotifications
} = require('../controllers/notification.controller');

const { protect, authorize } = require('../middleware/auth.middleware');

// Apply authentication middleware to all routes
router.use(protect);

// Public routes for authenticated users
router.get('/', getNotifications);
router.get('/unread/count', getUnreadCount);
router.get('/:id', getNotificationById);
router.put('/:id/read', markAsRead);

// Routes for creating and managing notifications (Admin, Coordinator, Company)
router.post('/', authorize('admin', 'coordinator', 'company'), createNotification);
router.put('/:id', authorize('admin', 'coordinator', 'company'), updateNotification);
router.delete('/:id', authorize('admin', 'coordinator', 'company'), deleteNotification);

// Admin-only routes
router.get('/all', authorize('admin'), getAllNotifications);

module.exports = router;
