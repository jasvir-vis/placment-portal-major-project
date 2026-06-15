const User = require('../models/User');
const StudentProfile = require('../models/StudentProfile');
const CompanyProfile = require('../models/CompanyProfile');
const Job = require('../models/Job');
const Application = require('../models/Application');

// @desc    One-time admin registration
// @route   POST /api/admin/register-first-admin
// @access  Public (only if no admin exists)
const registerFirstAdmin = async (req, res, next) => {
  try {
    // Check if any admin already exists
    const existingAdmin = await User.findOne({ role: 'admin' });
    
    if (existingAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Admin already exists. This endpoint can only be used once.'
      });
    }

    const { name, email, password } = req.body;

    // Validate input
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, and password are required'
      });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User already exists with this email'
      });
    }

    // Create admin user
    const admin = await User.create({
      name,
      email,
      password,
      role: 'admin',
      status: 'approved' // Admin is auto-approved
    });

    // Generate token
    const jwt = require('jsonwebtoken');
    const token = jwt.sign({ id: admin._id }, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRE,
    });

    res.status(201).json({
      success: true,
      data: {
        token,
        user: {
          id: admin._id,
          name: admin.name,
          email: admin.email,
          role: admin.role,
          status: admin.status
        }
      },
      message: 'First admin registered successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Check if admin exists
// @route   GET /api/admin/check-admin
// @access  Public
const checkAdminExists = async (req, res, next) => {
  try {
    const adminCount = await User.countDocuments({ role: 'admin' });
    
    res.status(200).json({
      success: true,
      data: {
        adminExists: adminCount > 0,
        adminCount
      },
      message: 'Admin check completed'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get dashboard analytics
// @route   GET /api/admin/dashboard
// @access  Private/Admin
const getDashboard = async (req, res, next) => {
  try {
    // Get counts
    const totalStudents = await StudentProfile.countDocuments();
    const totalCompanies = await CompanyProfile.countDocuments();
    const totalJobs = await Job.countDocuments();
    const totalApplications = await Application.countDocuments();
    
    // Get placed students
    const placedStudents = await StudentProfile.countDocuments({ placed: true });
    
    // Get pending users
    const pendingUsers = await User.countDocuments({ status: 'pending', role: { $ne: 'admin' } });
    
    // Get recent applications
    const recentApplications = await Application.find()
      .populate({
        path: 'studentId',
        select: 'rollNumber branch cgpa address',
        populate: {
          path: 'userId',
          select: 'name email'
        }
      })
      .populate('jobId', 'title companyName')
      .sort({ appliedAt: -1 })
      .limit(5);
    
    // Get job statistics
    const jobStats = await Job.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    // Get application statistics
    const applicationStats = await Application.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    res.status(200).json({
      success: true,
      data: {
        counts: {
          totalStudents,
          totalCompanies,
          totalJobs,
          totalApplications,
          placedStudents,
          pendingUsers
        },
        recentApplications,
        jobStats,
        applicationStats
      },
      message: 'Dashboard data retrieved successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Private/Admin
const getAllUsers = async (req, res, next) => {
  try {
    const { role, status, page = 1, limit = 10 } = req.query;
    
    // Build query
    const query = {};
    if (role) query.role = role;
    if (status) query.status = status;
    query.role = { $ne: 'admin' }; // Don't show admin users in list

    const users = await User.find(query)
      .select('-password')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await User.countDocuments(query);

    res.status(200).json({
      success: true,
      data: {
        users,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      },
      message: 'Users retrieved successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Approve/Reject user
// @route   PUT /api/admin/users/:id/status
// @access  Private/Admin
const updateUserStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    
    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status. Must be approved or rejected'
      });
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.status(200).json({
      success: true,
      data: user,
      message: `User ${status} successfully`
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete user
// @route   DELETE /api/admin/users/:id
// @access  Private/Admin
const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Don't allow deletion of admin users
    if (user.role === 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Cannot delete admin users'
      });
    }

    // Delete related profiles and data
    if (user.role === 'student') {
      await StudentProfile.deleteOne({ userId: user._id });
      await Application.deleteMany({ studentId: user._id });
    } else if (user.role === 'company') {
      await CompanyProfile.deleteOne({ userId: user._id });
      await Job.deleteMany({ companyId: user._id });
      await Application.deleteMany({ companyId: user._id });
    }

    // Delete user
    await User.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'User deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all students
// @route   GET /api/admin/students
// @access  Private/Admin
const getAllStudents = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, branch, year, placed } = req.query;
    
    // Build query
    const query = {};
    if (branch) query.branch = branch;
    if (year) query.year = year;
    if (placed !== undefined) query.placed = placed === 'true';

    const students = await StudentProfile.find(query)
      .populate('userId', 'name email status')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await StudentProfile.countDocuments(query);

    res.status(200).json({
      success: true,
      data: {
        students,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      },
      message: 'Students retrieved successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all companies
// @route   GET /api/admin/companies
// @access  Private/Admin
const getAllCompanies = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, industry, verified } = req.query;
    
    console.log('getAllCompanies query params:', { page, limit, industry, verified });
    
    // Build query
    const query = {};
    if (industry) query.industry = industry;
    if (verified !== undefined) query.verified = verified === 'true';
    
    console.log('Built query:', query);

    const companies = await CompanyProfile.find(query)
      .populate('userId', 'name email status')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    // Get job count for each company
    const companiesWithJobCount = await Promise.all(
      companies.map(async (company) => {
        const jobCount = await Job.countDocuments({ companyId: company._id });
        return {
          ...company.toObject(),
          jobCount
        };
      })
    );

    const total = await CompanyProfile.countDocuments(query);

    res.status(200).json({
      success: true,
      data: {
        companies: companiesWithJobCount,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      },
      message: 'Companies retrieved successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get company by ID
// @route   GET /api/admin/companies/:id
// @access  Private/Admin
const getCompanyById = async (req, res, next) => {
  try {
    const company = await CompanyProfile.findById(req.params.id)
      .populate('userId', 'name email status');

    if (!company) {
      return res.status(404).json({
        success: false,
        message: 'Company not found'
      });
    }

    // Get job count for this company
    const jobCount = await Job.countDocuments({ companyId: company._id });

    const companyWithJobCount = {
      ...company.toObject(),
      jobCount
    };

    res.status(200).json({
      success: true,
      data: companyWithJobCount,
      message: 'Company retrieved successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all jobs
// @route   GET /api/admin/jobs
// @access  Private/Admin
const getAllJobs = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, status, companyId } = req.query;
    
    // Build query
    const query = {};
    if (status) query.status = status;
    if (companyId) query.companyId = companyId;

    const jobs = await Job.find(query)
      .populate('companyId', 'companyName')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Job.countDocuments(query);

    res.status(200).json({
      success: true,
      data: {
        jobs,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      },
      message: 'Jobs retrieved successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Verify/Unverify company
// @route   PUT /api/admin/companies/:id/verify
// @access  Private/Admin
const verifyCompany = async (req, res, next) => {
  try {
    console.log('Verify company request:', {
      params: req.params,
      body: req.body,
      user: req.user
    });

    const { verified } = req.body;
    
    if (typeof verified !== 'boolean') {
      console.log('Invalid verified type:', typeof verified);
      return res.status(400).json({
        success: false,
        message: 'Verified status must be a boolean'
      });
    }

    console.log('Updating company:', req.params.id, 'to verified:', verified);
    
    const company = await CompanyProfile.findByIdAndUpdate(
      req.params.id,
      { verified },
      { new: true, runValidators: true }
    ).populate('userId', 'name email status');

    if (!company) {
      console.log('Company not found:', req.params.id);
      return res.status(404).json({
        success: false,
        message: 'Company not found'
      });
    }

    console.log('Company updated successfully:', company._id);

    res.status(200).json({
      success: true,
      data: company,
      message: `Company ${verified ? 'verified' : 'unverified'} successfully`
    });
  } catch (error) {
    console.error('Verify company error:', error);
    next(error);
  }
};

// @desc    Get all applications
// @route   GET /api/admin/applications
// @access  Private/Admin
const getAllApplications = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, status, studentId, companyId, jobId } = req.query;
    
    // Build query
    const query = {};
    if (status) query.status = status;
    if (studentId) query.studentId = studentId;
    if (companyId) query.companyId = companyId;
    if (jobId) query.jobId = jobId;

    const applications = await Application.find(query)
      .populate({
        path: 'studentId',
        select: 'rollNumber branch cgpa address',
        populate: {
          path: 'userId',
          select: 'name email'
        }
      })
      .populate('jobId', 'title companyName salary')
      .populate('companyId', 'companyName')
      .sort({ appliedAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Application.countDocuments(query);

    res.status(200).json({
      success: true,
      data: {
        applications,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      },
      message: 'Applications retrieved successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Download student resume
// @route   GET /api/admin/resume/:studentId
// @access  Private/Admin
const downloadResume = async (req, res, next) => {
  try {
    const { studentId } = req.params;
    
    // Find student profile with resume
    const student = await StudentProfile.findById(studentId);
    
    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found'
      });
    }
    
    if (!student.resume) {
      return res.status(404).json({
        success: false,
        message: 'Resume not found'
      });
    }
    
    // Get student name for filename
    const user = await User.findById(student.userId);
    const studentName = user?.name || 'Student';
    
    // Check if resume is a URL or base64 data
    if (student.resume.startsWith('data:')) {
      // Handle base64 encoded resume
      const matches = student.resume.match(/^data:(.+?);base64,(.+)$/);
      if (matches) {
        const mimeType = matches[1];
        const base64Data = matches[2];
        const buffer = Buffer.from(base64Data, 'base64');
        
        // Set appropriate headers for PDF download
        res.setHeader('Content-Type', mimeType);
        res.setHeader('Content-Disposition', `attachment; filename="${studentName.replace(/\s+/g, '_')}_Resume.pdf"`);
        res.setHeader('Content-Length', buffer.length);
        
        return res.send(buffer);
      }
    }
    
    // Handle URL-based resume (redirect to the URL)
    if (student.resume.startsWith('http')) {
      return res.status(200).json({
        success: true,
        data: {
          resumeUrl: student.resume,
          filename: `${studentName.replace(/\s+/g, '_')}_Resume.pdf`,
          isUrl: true
        },
        message: 'Resume URL retrieved successfully'
      });
    }
    
    // If it's a local file path, serve the file
    const fs = require('fs');
    const path = require('path');
    
    if (fs.existsSync(student.resume)) {
      const fileExtension = path.extname(student.resume).toLowerCase();
      const mimeType = fileExtension === '.pdf' ? 'application/pdf' : 'application/octet-stream';
      
      res.setHeader('Content-Type', mimeType);
      res.setHeader('Content-Disposition', `attachment; filename="${studentName.replace(/\s+/g, '_')}_Resume${fileExtension}"`);
      
      const fileStream = fs.createReadStream(student.resume);
      fileStream.pipe(res);
    } else {
      return res.status(404).json({
        success: false,
        message: 'Resume file not found'
      });
    }
  } catch (error) {
    next(error);
  }
};

// Export all functions
module.exports = {
  registerFirstAdmin,
  checkAdminExists,
  getDashboard,
  getAllUsers,
  updateUserStatus,
  deleteUser,
  getAllStudents,
  getAllCompanies,
  getCompanyById,
  verifyCompany,
  getAllJobs,
  getAllApplications,
  downloadResume
};
