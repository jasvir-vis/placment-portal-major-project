const Notification = require('../models/Notification');
const User = require('../models/User');

// @desc    Create a new notification
// @route   POST /api/notifications
// @access  Private (Admin, Coordinator, Company)
exports.createNotification = async (req, res, next) => {
  try {
    const {
      title,
      message,
      type,
      priority,
      targetRoles,
      expiresAt,
      attachments,
      actionUrl,
      actionText
    } = req.body;

    // Validate targetRoles
    if (!targetRoles || !Array.isArray(targetRoles) || targetRoles.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'At least one target role must be selected'
      });
    }

    const validRoles = ['student', 'coordinator', 'company', 'admin'];
    const invalidRoles = targetRoles.filter(role => !validRoles.includes(role));
    
    if (invalidRoles.length > 0) {
      return res.status(400).json({
        success: false,
        message: `Invalid target roles: ${invalidRoles.join(', ')}`
      });
    }

    // Get user role from the authenticated user
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const notification = await Notification.create({
      title,
      message,
      type: type || 'info',
      priority: priority || 'medium',
      targetRoles,
      createdBy: req.user._id,
      createdByRole: user.role,
      expiresAt: expiresAt || null,
      attachments: attachments || [],
      actionUrl: actionUrl || null,
      actionText: actionText || null
    });

    // Populate creator information
    await notification.populate('createdBy', 'name email');

    res.status(201).json({
      success: true,
      data: { notification },
      message: 'Notification created successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all notifications for the current user's role
// @route   GET /api/notifications
// @access  Private
exports.getNotifications = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, all = false } = req.query;
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    let notifications;
    let total;

    if (all === 'true') {
      // Get paginated notifications
      notifications = await Notification.getPaginatedByRole(user.role, parseInt(page), parseInt(limit));
      total = await Notification.countByRole(user.role);
    } else {
      // Get recent notifications (limited)
      notifications = await Notification.getActiveByRole(user.role, parseInt(limit) || 10);
      total = notifications.length;
    }

    // Mark notifications as read if requested
    if (req.query.markAsRead === 'true') {
      const notificationIds = notifications.map(n => n._id);
      await Notification.updateMany(
        { 
          _id: { $in: notificationIds },
          'readBy.user': { $ne: req.user._id }
        },
        { 
          $push: { readBy: { user: req.user._id, readAt: new Date() } }
        }
      );
    }

    res.status(200).json({
      success: true,
      data: {
        notifications,
        pagination: all === 'true' ? {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / parseInt(limit))
        } : null
      },
      message: 'Notifications retrieved successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get notification by ID
// @route   GET /api/notifications/:id
// @access  Private
exports.getNotificationById = async (req, res, next) => {
  try {
    const notification = await Notification.findById(req.params.id)
      .populate('createdBy', 'name email');

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: 'Notification not found'
      });
    }

    // Check if user has access to this notification
    const user = await User.findById(req.user._id);
    if (!user || !notification.targetRoles.includes(user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Access denied to this notification'
      });
    }

    res.status(200).json({
      success: true,
      data: { notification },
      message: 'Notification retrieved successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update notification
// @route   PUT /api/notifications/:id
// @access  Private (Admin, Coordinator, Company)
exports.updateNotification = async (req, res, next) => {
  try {
    const notification = await Notification.findById(req.params.id);

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: 'Notification not found'
      });
    }

    // Check if user created this notification or is admin
    const user = await User.findById(req.user._id);
    if (notification.createdBy.toString() !== req.user._id.toString() && user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only update your own notifications'
      });
    }

    const {
      title,
      message,
      type,
      priority,
      targetRoles,
      expiresAt,
      isActive,
      attachments,
      actionUrl,
      actionText
    } = req.body;

    // Validate targetRoles if provided
    if (targetRoles) {
      if (!Array.isArray(targetRoles) || targetRoles.length === 0) {
        return res.status(400).json({
          success: false,
          message: 'At least one target role must be selected'
        });
      }

      const validRoles = ['student', 'coordinator', 'company', 'admin'];
      const invalidRoles = targetRoles.filter(role => !validRoles.includes(role));
      
      if (invalidRoles.length > 0) {
        return res.status(400).json({
          success: false,
          message: `Invalid target roles: ${invalidRoles.join(', ')}`
        });
      }
    }

    // Update notification
    const updatedNotification = await Notification.findByIdAndUpdate(
      req.params.id,
      {
        title: title || notification.title,
        message: message || notification.message,
        type: type || notification.type,
        priority: priority || notification.priority,
        targetRoles: targetRoles || notification.targetRoles,
        expiresAt: expiresAt !== undefined ? expiresAt : notification.expiresAt,
        isActive: isActive !== undefined ? isActive : notification.isActive,
        attachments: attachments || notification.attachments,
        actionUrl: actionUrl !== undefined ? actionUrl : notification.actionUrl,
        actionText: actionText !== undefined ? actionText : notification.actionText
      },
      { new: true, runValidators: true }
    ).populate('createdBy', 'name email');

    res.status(200).json({
      success: true,
      data: { notification: updatedNotification },
      message: 'Notification updated successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete notification
// @route   DELETE /api/notifications/:id
// @access  Private (Admin, Coordinator, Company)
exports.deleteNotification = async (req, res, next) => {
  try {
    const notification = await Notification.findById(req.params.id);

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: 'Notification not found'
      });
    }

    // Check if user created this notification or is admin
    const user = await User.findById(req.user._id);
    if (notification.createdBy.toString() !== req.user._id.toString() && user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only delete your own notifications'
      });
    }

    await notification.remove();

    res.status(200).json({
      success: true,
      data: null,
      message: 'Notification deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Mark notification as read
// @route   PUT /api/notifications/:id/read
// @access  Private
exports.markAsRead = async (req, res, next) => {
  try {
    const notification = await Notification.findById(req.params.id);

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: 'Notification not found'
      });
    }

    // Check if user has access to this notification
    const user = await User.findById(req.user._id);
    if (!user || !notification.targetRoles.includes(user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Access denied to this notification'
      });
    }

    await notification.markAsRead(req.user._id);

    res.status(200).json({
      success: true,
      data: { notification },
      message: 'Notification marked as read'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get unread notifications count
// @route   GET /api/notifications/unread/count
// @access  Private
exports.getUnreadCount = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const notifications = await Notification.getActiveByRole(user.role, 100);
    const unreadCount = notifications.filter(notification => 
      !notification.isReadBy(req.user._id)
    ).length;

    res.status(200).json({
      success: true,
      data: { unreadCount },
      message: 'Unread count retrieved successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all notifications (for admin dashboard)
// @route   GET /api/notifications/all
// @access  Private/Admin
exports.getAllNotifications = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, role, isActive } = req.query;
    
    // Build query
    const query = {};
    if (role) query.targetRoles = role;
    if (isActive !== undefined) query.isActive = isActive === 'true';

    const skip = (page - 1) * limit;

    const notifications = await Notification.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .populate('createdBy', 'name email');

    const total = await Notification.countDocuments(query);

    res.status(200).json({
      success: true,
      data: {
        notifications,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / parseInt(limit))
        }
      },
      message: 'All notifications retrieved successfully'
    });
  } catch (error) {
    next(error);
  }
};
