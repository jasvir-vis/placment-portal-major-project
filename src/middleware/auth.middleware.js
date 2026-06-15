const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Protect routes - verify JWT token
exports.protect = async (req, res, next) => {
  try {
    let token;

    // Get token from header
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    // Check if token exists
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Access denied. No token provided.'
      });
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Get user from token
    const user = await User.findById(decoded.id).select('+password');
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid token. User not found.'
      });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Invalid token.'
    });
  }
};

// Role-based authorization
exports.authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Insufficient permissions.'
      });
    }
    next();
  };
};

// Check if user is approved (except admins and students can login with pending status)
exports.checkApproval = (allowPendingFor = []) => {
  return (req, res, next) => {
    // Allow students to login even if pending
    if (allowPendingFor.includes(req.user.role) && req.user.status === 'pending') {
      return next();
    }

    // Admins are auto-approved
    if (req.user.role === 'admin') {
      return next();
    }

    // Check if user is approved
    if (req.user.status !== 'approved') {
      return res.status(403).json({
        success: false,
        message: `Access denied. Your account is ${req.user.status}. Please wait for admin approval.`
      });
    }

    next();
  };
};

// Check if user profile is completed
exports.checkProfileCompletion = (profileType) => {
  return async (req, res, next) => {
    try {
      let profile;
      
      if (profileType === 'student') {
        const StudentProfile = require('../models/StudentProfile');
        profile = await StudentProfile.findOne({ userId: req.user._id });
      } else if (profileType === 'company') {
        const CompanyProfile = require('../models/CompanyProfile');
        profile = await CompanyProfile.findOne({ userId: req.user._id });
      }

      if (!profile || !profile.profileCompleted) {
        return res.status(403).json({
          success: false,
          message: 'Please complete your profile first.'
        });
      }

      req.profile = profile;
      next();
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: 'Error checking profile completion.'
      });
    }
  };
};
