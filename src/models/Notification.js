const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Notification title is required'],
    trim: true,
    maxlength: [200, 'Title cannot exceed 200 characters']
  },
  message: {
    type: String,
    required: [true, 'Notification message is required'],
    trim: true,
    maxlength: [1000, 'Message cannot exceed 1000 characters']
  },
  type: {
    type: String,
    enum: ['info', 'warning', 'success', 'error', 'announcement'],
    default: 'info'
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium'
  },
  targetRoles: [{
    type: String,
    enum: ['student', 'coordinator', 'company', 'admin'],
    required: true
  }],
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Creator information is required']
  },
  createdByRole: {
    type: String,
    enum: ['student', 'coordinator', 'company', 'admin'],
    required: [true, 'Creator role is required']
  },
  isActive: {
    type: Boolean,
    default: true
  },
  expiresAt: {
    type: Date,
    default: null
  },
  readBy: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    readAt: {
      type: Date,
      default: Date.now
    }
  }],
  attachments: [{
    filename: String,
    url: String,
    size: Number
  }],
  actionUrl: {
    type: String,
    default: null
  },
  actionText: {
    type: String,
    default: null
  }
}, {
  timestamps: true
});

// Index for efficient queries
notificationSchema.index({ targetRoles: 1, isActive: 1, createdAt: -1 });
notificationSchema.index({ createdBy: 1 });
notificationSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

// Virtual for checking if notification is expired
notificationSchema.virtual('isExpired').get(function() {
  return this.expiresAt && this.expiresAt < new Date();
});

// Virtual for getting unread count by role
notificationSchema.virtual('unreadCount').get(function() {
  return this.targetRoles.length - this.readBy.length;
});

// Pre-save middleware to handle expiration
notificationSchema.pre('save', function(next) {
  if (this.isModified('expiresAt') && this.expiresAt && this.expiresAt < new Date()) {
    this.isActive = false;
  }
  next();
});

// Static method to get active notifications for a user role
notificationSchema.statics.getActiveByRole = function(role, limit = 10) {
  return this.find({
    targetRoles: role,
    isActive: true,
    $or: [
      { expiresAt: null },
      { expiresAt: { $gt: new Date() } }
    ]
  })
  .sort({ createdAt: -1 })
  .limit(limit)
  .populate('createdBy', 'name email');
};

// Static method to get paginated notifications
notificationSchema.statics.getPaginatedByRole = function(role, page = 1, limit = 10) {
  const skip = (page - 1) * limit;
  
  return this.find({
    targetRoles: role,
    isActive: true,
    $or: [
      { expiresAt: null },
      { expiresAt: { $gt: new Date() } }
    ]
  })
  .sort({ createdAt: -1 })
  .skip(skip)
  .limit(limit)
  .populate('createdBy', 'name email');
};

// Static method to count notifications by role
notificationSchema.statics.countByRole = function(role) {
  return this.countDocuments({
    targetRoles: role,
    isActive: true,
    $or: [
      { expiresAt: null },
      { expiresAt: { $gt: new Date() } }
    ]
  });
};

// Instance method to mark as read by user
notificationSchema.methods.markAsRead = function(userId) {
  const alreadyRead = this.readBy.some(read => read.user.toString() === userId.toString());
  
  if (!alreadyRead) {
    this.readBy.push({ user: userId });
    return this.save();
  }
  
  return Promise.resolve(this);
};

// Instance method to check if user has read
notificationSchema.methods.isReadBy = function(userId) {
  return this.readBy.some(read => read.user.toString() === userId.toString());
};

module.exports = mongoose.model('Notification', notificationSchema);
