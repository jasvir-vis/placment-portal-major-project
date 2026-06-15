const CompanyProfile = require('../models/CompanyProfile');
const Job = require('../models/Job');
const Application = require('../models/Application');

// @desc    Get company dashboard
// @route   GET /api/company/dashboard
// @access  Private/Company
exports.getDashboard = async (req, res, next) => {
  try {
    const company = await CompanyProfile.findOne({ userId: req.user._id })
      .populate('userId', 'name email status');

    if (!company) {
      // Return default data for companies without profiles
      return res.status(200).json({
        success: true,
        data: {
          profile: null,
          stats: {
            totalJobs: 0,
            activeJobs: 0,
            totalApplications: 0,
            shortlistedApplications: 0,
            selectedApplications: 0
          },
          recentApplications: [],
          message: 'Please complete your profile to access full dashboard features'
        },
        message: 'Dashboard data retrieved (profile not created yet)'
      });
    }

    // Get job statistics
    const jobStats = await Job.aggregate([
      { $match: { companyId: company._id } },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    // Get application statistics
    const applicationStats = await Application.aggregate([
      { $match: { companyId: company._id } },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    // Get recent applications
    const recentApplications = await Application.find({ companyId: company._id })
      .populate({
        path: 'studentId',
        select: 'rollNumber branch cgpa phone address',
        populate: {
          path: 'userId',
          select: 'name email'
        }
      })
      .populate('jobId', 'title')
      .sort({ appliedAt: -1 })
      .limit(10);

    // Get total jobs and applications
    const totalJobs = await Job.countDocuments({ companyId: company._id });
    const totalApplications = await Application.countDocuments({ companyId: company._id });

    res.status(200).json({
      success: true,
      data: {
        company,
        jobStats,
        applicationStats,
        recentApplications,
        totalJobs,
        totalApplications
      },
      message: 'Dashboard data retrieved successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create or update company profile
// @route   POST /api/company/profile
// @route   PUT /api/company/profile
// @access  Private/Company
exports.updateProfile = async (req, res, next) => {
  try {
    const {
      companyName,
      industry,
      website,
      description,
      headquarters,
      foundedYear,
      employeeCount,
      hrContact
    } = req.body;

    let profile = await CompanyProfile.findOne({ userId: req.user._id });

    if (profile) {
      // Update existing profile
      profile = await CompanyProfile.findOneAndUpdate(
        { userId: req.user._id },
        {
          companyName,
          industry,
          website,
          description,
          headquarters,
          foundedYear,
          employeeCount,
          hrContact,
          profileCompleted: true
        },
        { new: true, runValidators: true }
      );
    } else {
      // Create new profile
      profile = await CompanyProfile.create({
        userId: req.user._id,
        companyName,
        industry,
        website,
        description,
        headquarters,
        foundedYear,
        employeeCount,
        hrContact,
        profileCompleted: true
      });
    }

    res.status(200).json({
      success: true,
      data: profile,
      message: 'Profile updated successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get company profile
// @route   GET /api/company/profile
// @access  Private/Company
exports.getProfile = async (req, res, next) => {
  try {
    const profile = await CompanyProfile.findOne({ userId: req.user._id })
      .populate('userId', 'name email status');

    if (!profile) {
      // Return default profile data
      return res.status(200).json({
        success: true,
        data: {
          userId: req.user._id,
          companyName: '',
          industry: '',
          headquarters: '',
          foundedYear: '',
          employeeCount: 0,
          website: '',
          description: '',
          hrContact: {
            name: '',
            email: '',
            phone: ''
          },
          profileCompleted: false
        },
        message: 'Profile not created yet'
      });
    }

    res.status(200).json({
      success: true,
      data: profile,
      message: 'Profile retrieved successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create job
// @route   POST /api/company/jobs
// @access  Private/Company
exports.createJob = async (req, res, next) => {
  try {
    const company = await CompanyProfile.findOne({ userId: req.user._id });

    if (!company) {
      return res.status(404).json({
        success: false,
        message: 'Company profile not found'
      });
    }

    const jobData = {
      ...req.body,
      companyId: company._id,
      companyName: company.companyName
    };

    const job = await Job.create(jobData);

    res.status(201).json({
      success: true,
      data: job,
      message: 'Job created successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get company jobs
// @route   GET /api/company/jobs
// @access  Private/Company
exports.getJobs = async (req, res, next) => {
  try {
    const company = await CompanyProfile.findOne({ userId: req.user._id });

    if (!company) {
      return res.status(404).json({
        success: false,
        message: 'Company profile not found'
      });
    }

    const { page = 1, limit = 10, status } = req.query;

    // Build query
    const query = { companyId: company._id };
    if (status) query.status = status;

    const jobs = await Job.find(query)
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

// @desc    Update job
// @route   PUT /api/company/jobs/:id
// @access  Private/Company
exports.updateJob = async (req, res, next) => {
  try {
    const company = await CompanyProfile.findOne({ userId: req.user._id });

    if (!company) {
      return res.status(404).json({
        success: false,
        message: 'Company profile not found'
      });
    }

    const job = await Job.findOneAndUpdate(
      { _id: req.params.id, companyId: company._id },
      req.body,
      { new: true, runValidators: true }
    );

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found or you do not have permission to update it'
      });
    }

    res.status(200).json({
      success: true,
      data: job,
      message: 'Job updated successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete job
// @route   DELETE /api/company/jobs/:id
// @access  Private/Company
exports.deleteJob = async (req, res, next) => {
  try {
    const company = await CompanyProfile.findOne({ userId: req.user._id });

    if (!company) {
      return res.status(404).json({
        success: false,
        message: 'Company profile not found'
      });
    }

    const job = await Job.findOne({ _id: req.params.id, companyId: company._id });

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found or you do not have permission to delete it'
      });
    }

    // Check if there are applications for this job
    const applicationCount = await Application.countDocuments({ jobId: job._id });
    
    if (applicationCount > 0) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete job with existing applications'
      });
    }

    await Job.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Job deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get job applicants
// @route   GET /api/company/jobs/:id/applicants
// @access  Private/Company
exports.getApplicants = async (req, res, next) => {
  try {
    const company = await CompanyProfile.findOne({ userId: req.user._id });

    if (!company) {
      return res.status(404).json({
        success: false,
        message: 'Company profile not found'
      });
    }

    const job = await Job.findOne({ _id: req.params.id, companyId: company._id });

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found or you do not have permission to view applicants'
      });
    }

    const { page = 1, limit = 10, status } = req.query;

    // Build query
    const query = { jobId: job._id };
    if (status) query.status = status;

    const applications = await Application.find(query)
      .populate('studentId', 'rollNumber name branch cgpa tenthPercentage twelfthPercentage skills phone')
      .sort({ appliedAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Application.countDocuments(query);

    res.status(200).json({
      success: true,
      data: {
        applications,
        job,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      },
      message: 'Applicants retrieved successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update application status
// @route   PUT /api/company/applications/:id/status
// @access  Private/Company
exports.updateApplicationStatus = async (req, res, next) => {
  try {
    const company = await CompanyProfile.findOne({ userId: req.user._id });

    if (!company) {
      return res.status(404).json({
        success: false,
        message: 'Company profile not found'
      });
    }

    const { status, rounds, finalResult, packageDetails } = req.body;

    if (!['Applied', 'Shortlisted', 'Selected', 'Rejected', 'On Hold'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status'
      });
    }

    const application = await Application.findOne({
      _id: req.params.id,
      companyId: company._id
    }).populate('jobId');

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found or you do not have permission to update it'
      });
    }

    // Update application
    const updateData = { status };
    
    if (rounds) updateData.rounds = rounds;
    if (finalResult) updateData.finalResult = finalResult;
    if (packageDetails) updateData.packageDetails = packageDetails;

    const updatedApplication = await Application.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    )
      .populate('studentId', 'rollNumber name branch cgpa')
      .populate('jobId', 'title companyName');

    // If student is selected, update student profile
    if (status === 'Selected' || finalResult === 'Selected') {
      await StudentProfile.findByIdAndUpdate(
        application.studentId,
        { 
          placed: true,
          placedCompany: company._id
        }
      );
    }

    res.status(200).json({
      success: true,
      data: updatedApplication,
      message: 'Application status updated successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all applications for company
// @route   GET /api/company/applications
// @access  Private/Company
exports.getAllApplications = async (req, res, next) => {
  try {
    const company = await CompanyProfile.findOne({ userId: req.user._id });

    if (!company) {
      return res.status(404).json({
        success: false,
        message: 'Company profile not found'
      });
    }

    const { page = 1, limit = 10, status, jobId } = req.query;

    // Build query
    const query = { companyId: company._id };
    if (status) query.status = status;
    if (jobId) query.jobId = jobId;

    const applications = await Application.find(query)
      .populate({
        path: 'studentId',
        select: 'rollNumber branch cgpa phone address',
        populate: {
          path: 'userId',
          select: 'name email'
        }
      })
      .populate('jobId', 'title salary type')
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
// @route   GET /api/company/resume/:studentId
// @access  Private/Company
exports.downloadResume = async (req, res, next) => {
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
