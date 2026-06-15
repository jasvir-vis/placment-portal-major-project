const StudentProfile = require('../models/StudentProfile');
const User = require('../models/User');
const Application = require('../models/Application');
const Job = require('../models/Job');
const CompanyProfile = require('../models/CompanyProfile');

// @desc    Get coordinator dashboard
// @route   GET /api/coordinator/dashboard
// @access  Private/Coordinator
exports.getDashboard = async (req, res, next) => {
  try {
    // Get student statistics
    const totalStudents = await StudentProfile.countDocuments();
    const pendingStudents = await StudentProfile.countDocuments({ profileCompleted: false });
    const placedStudents = await StudentProfile.countDocuments({ placed: true });

    // Get application statistics
    const totalApplications = await Application.countDocuments();
    const applicationStats = await Application.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    // Get recent applications
    const recentApplications = await Application.find()
      .populate({
        path: 'studentId',
        select: 'rollNumber branch cgpa backlogs phone skills year address',
        populate: {
          path: 'userId',
          select: 'name email'
        }
      })
      .populate('jobId', 'title companyName salary type location')
      .populate('companyId', 'companyName')
      .sort({ appliedAt: -1 })
      .limit(5);

    // Get job statistics
    const activeJobs = await Job.countDocuments({ status: 'Active' });
    const closedJobs = await Job.countDocuments({ status: 'Closed' });

    res.status(200).json({
      success: true,
      data: {
        studentStats: {
          totalStudents,
          pendingStudents,
          placedStudents
        },
        applicationStats,
        recentApplications,
        jobStats: {
          activeJobs,
          closedJobs
        },
        totalApplications
      },
      message: 'Dashboard data retrieved successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all students
// @route   GET /api/coordinator/students
// @access  Private/Coordinator
exports.getAllStudents = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, branch, year, placed, profileCompleted } = req.query;
    
    // Build query
    const query = {};
    if (branch) query.branch = branch;
    if (year) query.year = year;
    if (placed !== undefined) query.placed = placed === 'true';
    if (profileCompleted !== undefined) query.profileCompleted = profileCompleted === 'true';

    const students = await StudentProfile.find(query)
      .populate('userId', 'name email status')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    // Add application count for each student
    const studentsWithCounts = await Promise.all(
      students.map(async (student) => {
        const applicationCount = await Application.countDocuments({ studentId: student._id });
        return {
          ...student.toObject(),
          applicationCount
        };
      })
    );

    const total = await StudentProfile.countDocuments(query);

    res.status(200).json({
      success: true,
      data: {
        students: studentsWithCounts,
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

// @desc    Approve or reject student profile
// @route   PUT /api/coordinator/students/:id/approve
// @access  Private/Coordinator
exports.approveStudent = async (req, res, next) => {
  try {
    const { approved } = req.body;
    
    if (typeof approved !== 'boolean') {
      return res.status(400).json({
        success: false,
        message: 'Approved field must be boolean'
      });
    }

    const student = await StudentProfile.findById(req.params.id)
      .populate('userId');

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found'
      });
    }

    // Update student profile approval status
    student.profileCompleted = approved;
    await student.save();

    // Update user status if needed
    if (approved && student.userId.status === 'pending') {
      await User.findByIdAndUpdate(student.userId._id, { status: 'approved' });
    }

    res.status(200).json({
      success: true,
      data: student,
      message: `Student profile ${approved ? 'approved' : 'rejected'} successfully`
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all applications
// @route   GET /api/coordinator/applications
// @access  Private/Coordinator
exports.getAllApplications = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, status, branch, company } = req.query;
    
    // Build query
    const query = {};
    if (status) query.status = status;

    // If branch filter, we need to join with student profile
    let applications;
    let total;

    if (branch || company) {
      let matchQuery = {};
      if (status) matchQuery.status = status;
      
      applications = await Application.find(matchQuery)
        .populate({
          path: 'studentId',
          match: branch ? { branch } : {},
          select: 'rollNumber branch cgpa backlogs phone skills year'
        })
        .populate('studentId.userId', 'name email')
        .populate('jobId', 'title companyName salary type location')
        .populate('companyId', 'companyName')
        .sort({ appliedAt: -1 })
        .limit(limit * 1)
        .skip((page - 1) * limit);

      // Filter out students that don't match branch criteria
      if (branch) {
        applications = applications.filter(app => app.studentId);
      }

      // Filter by company if specified
      if (company) {
        applications = applications.filter(app => 
          app.companyId.companyName.toLowerCase().includes(company.toLowerCase())
        );
      }

      total = applications.length;
    } else {
      applications = await Application.find(query)
        .populate({
          path: 'studentId',
          select: 'rollNumber branch cgpa backlogs phone skills year address',
          populate: {
            path: 'userId',
            select: 'name email'
          }
        })
        .populate('jobId', 'title companyName salary type location')
        .populate('companyId', 'companyName')
        .sort({ appliedAt: -1 })
        .limit(limit * 1)
        .skip((page - 1) * limit);

      total = await Application.countDocuments(query);
    }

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

// @desc    Get student details
// @route   GET /api/coordinator/students/:id
// @access  Private/Coordinator
exports.getStudentDetails = async (req, res, next) => {
  try {
    const student = await StudentProfile.findById(req.params.id)
      .populate('userId', 'name email status createdAt');

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found'
      });
    }

    // Get application history
    const applications = await Application.find({ studentId: student._id })
      .populate('jobId', 'title companyName salary type location')
      .populate('companyId', 'companyName')
      .sort({ appliedAt: -1 });

    res.status(200).json({
      success: true,
      data: {
        student,
        applications
      },
      message: 'Student details retrieved successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update student status (placed/not placed)
// @route   PUT /api/coordinator/students/:id/status
// @access  Private/Coordinator
exports.updateStudentStatus = async (req, res, next) => {
  try {
    const { placed, placedCompany } = req.body;
    
    if (typeof placed !== 'boolean') {
      return res.status(400).json({
        success: false,
        message: 'Placed field must be boolean'
      });
    }

    const student = await StudentProfile.findByIdAndUpdate(
      req.params.id,
      { 
        placed,
        placedCompany: placed && placedCompany ? placedCompany : null
      },
      { new: true, runValidators: true }
    ).populate('userId', 'name email');

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found'
      });
    }

    res.status(200).json({
      success: true,
      data: student,
      message: `Student marked as ${placed ? 'placed' : 'not placed'} successfully`
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get placement statistics
// @route   GET /api/coordinator/statistics
// @access  Private/Coordinator
exports.getStatistics = async (req, res, next) => {
  try {
    // Branch-wise placement statistics
    const branchStats = await StudentProfile.aggregate([
      {
        $group: {
          _id: '$branch',
          total: { $sum: 1 },
          placed: { $sum: { $cond: ['$placed', 1, 0] } }
        }
      },
      {
        $addFields: {
          placementRate: { $multiply: [{ $divide: ['$placed', '$total'] }, 100] }
        }
      }
    ]);

    // Company-wise placement statistics
    const companyStats = await StudentProfile.aggregate([
      { $match: { placed: true } },
      {
        $lookup: {
          from: 'companyprofiles',
          localField: 'placedCompany',
          foreignField: '_id',
          as: 'company'
        }
      },
      { $unwind: '$company' },
      {
        $group: {
          _id: '$company.companyName',
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } }
    ]);

    // CGPA distribution
    const cgpaDistribution = await StudentProfile.aggregate([
      {
        $bucket: {
          groupBy: '$cgpa',
          boundaries: [0, 6, 7, 8, 9, 10],
          default: 'Other',
          output: {
            count: { $sum: 1 },
            placed: { $sum: { $cond: ['$placed', 1, 0] } }
          }
        }
      }
    ]);

    // Year-wise placement statistics
    const yearStats = await StudentProfile.aggregate([
      {
        $group: {
          _id: '$year',
          total: { $sum: 1 },
          placed: { $sum: { $cond: ['$placed', 1, 0] } }
        }
      },
      {
        $addFields: {
          placementRate: { $multiply: [{ $divide: ['$placed', '$total'] }, 100] }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    res.status(200).json({
      success: true,
      data: {
        branchStats,
        companyStats,
        cgpaDistribution,
        yearStats
      },
      message: 'Statistics retrieved successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Add note to student application
// @route   POST /api/coordinator/applications/:id/notes
// @access  Private/Coordinator
exports.addApplicationNote = async (req, res, next) => {
  try {
    const { note } = req.body;

    if (!note || note.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Note is required'
      });
    }

    const application = await Application.findByIdAndUpdate(
      req.params.id,
      {
        $push: {
          notes: {
            note: note.trim(),
            addedBy: req.user._id,
            addedAt: new Date()
          }
        }
      },
      { new: true, runValidators: true }
    )
      .populate('studentId', 'rollNumber name')
      .populate('jobId', 'title companyName')
      .populate('notes.addedBy', 'name');

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found'
      });
    }

    res.status(200).json({
      success: true,
      data: application,
      message: 'Note added successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all companies for coordinator
// @route   GET /api/coordinator/companies
// @access  Private/Coordinator
exports.getAllCompanies = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, search } = req.query;

    // Build query
    let query = {};

    if (search) {
      query.$or = [
        { companyName: { $regex: search, $options: 'i' } },
        { 'hrContact.email': { $regex: search, $options: 'i' } },
        { headquarters: { $regex: search, $options: 'i' } }
      ];
    }

    // Get companies
    const companies = await CompanyProfile.find(query)
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await CompanyProfile.countDocuments(query);

    res.status(200).json({
      success: true,
      data: companies,
      message: 'Companies retrieved successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create company
// @route   POST /api/coordinator/companies
// @access  Private/Coordinator
exports.createCompany = async (req, res, next) => {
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

    const company = new CompanyProfile({
      companyName,
      industry,
      website,
      description,
      headquarters,
      foundedYear,
      employeeCount,
      hrContact,
      verified: false
    });

    const savedCompany = await company.save();

    res.status(201).json({
      success: true,
      data: savedCompany,
      message: 'Company created successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update company
// @route   PUT /api/coordinator/companies/:id
// @access  Private/Coordinator
exports.updateCompany = async (req, res, next) => {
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

    const company = await CompanyProfile.findByIdAndUpdate(
      req.params.id,
      {
        companyName,
        industry,
        website,
        description,
        headquarters,
        foundedYear,
        employeeCount,
        hrContact
      },
      { new: true, runValidators: true }
    );

    if (!company) {
      return res.status(404).json({
        success: false,
        message: 'Company not found'
      });
    }

    res.status(200).json({
      success: true,
      data: company,
      message: 'Company updated successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete company
// @route   DELETE /api/coordinator/companies/:id
// @access  Private/Coordinator
exports.deleteCompany = async (req, res, next) => {
  try {
    const company = await CompanyProfile.findByIdAndDelete(req.params.id);

    if (!company) {
      return res.status(404).json({
        success: false,
        message: 'Company not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Company deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Verify company
// @route   PUT /api/coordinator/companies/:id/verify
// @access  Private/Coordinator
exports.verifyCompany = async (req, res, next) => {
  try {
    const company = await CompanyProfile.findByIdAndUpdate(
      req.params.id,
      { verified: true },
      { new: true, runValidators: true }
    );

    if (!company) {
      return res.status(404).json({
        success: false,
        message: 'Company not found'
      });
    }

    res.status(200).json({
      success: true,
      data: company,
      message: 'Company verified successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all jobs for coordinator
// @route   GET /api/coordinator/jobs
// @access  Private/Coordinator
exports.getAllJobs = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, search, type, location } = req.query;

    // Build query
    let query = {};

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { companyName: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    if (type) query.type = type;
    if (location) query.location = { $regex: location, $options: 'i' };

    // Get jobs
    const jobs = await Job.find(query)
      .populate('companyId', 'name')
      .select('title description type location salary deadline driveDate positionsAvailable eligibility requirements benefits selectionProcess status createdAt companyName companyId')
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

// @desc    Create job
// @route   POST /api/coordinator/jobs
// @access  Private/Coordinator
exports.createJob = async (req, res, next) => {
  try {
    const {
      title,
      description,
      type,
      location,
      salary,
      deadline,
      driveDate,
      positionsAvailable,
      eligibility,
      requirements,
      benefits,
      selectionProcess,
      companyId
    } = req.body;

    const job = new Job({
      title,
      description,
      type,
      location,
      salary,
      deadline,
      driveDate,
      positionsAvailable,
      eligibility,
      requirements,
      benefits,
      selectionProcess,
      companyId,
      status: 'Active'
    });

    const savedJob = await job.save();

    res.status(201).json({
      success: true,
      data: savedJob,
      message: 'Job created successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update job
// @route   PUT /api/coordinator/jobs/:id
// @access  Private/Coordinator
exports.updateJob = async (req, res, next) => {
  try {
    const {
      title,
      description,
      type,
      location,
      salary,
      deadline,
      driveDate,
      positionsAvailable,
      eligibility,
      requirements,
      benefits,
      selectionProcess,
      companyId
    } = req.body;

    const job = await Job.findByIdAndUpdate(
      req.params.id,
      {
        title,
        description,
        type,
        location,
        salary,
        deadline,
        driveDate,
        positionsAvailable,
        eligibility,
        requirements,
        benefits,
        selectionProcess,
        companyId
      },
      { new: true, runValidators: true }
    );

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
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
// @route   DELETE /api/coordinator/jobs/:id
// @access  Private/Coordinator
exports.deleteJob = async (req, res, next) => {
  try {
    const job = await Job.findByIdAndDelete(req.params.id);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Job deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};
