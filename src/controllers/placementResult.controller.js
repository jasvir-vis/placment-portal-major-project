const mongoose = require('mongoose');
const PlacementResult = require('../models/PlacementResult');
const Application = require('../models/Application');
const StudentProfile = require('../models/StudentProfile');
const Job = require('../models/Job');
const CompanyProfile = require('../models/CompanyProfile');
const User = require('../models/User');

// @desc    Create placement result
// @route   POST /api/placement-results
// @access  Private (Admin, Coordinator, Company)
exports.createPlacementResult = async (req, res, next) => {
  try {
    const {
      student,
      job,
      application,
      resultStatus,
      resultType,
      packageDetails,
      location,
      joiningDate,
      remarks,
      documents
    } = req.body;

    // Verify application exists and belongs to the job
    const applicationDoc = await Application.findById(application).populate('job student');
    if (!applicationDoc) {
      return res.status(404).json({
        success: false,
        message: 'Application not found'
      });
    }

    // Verify job exists
    const jobDoc = await Job.findById(job);
    if (!jobDoc) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }

    // Verify student exists
    const studentDoc = await StudentProfile.findById(student);
    if (!studentDoc) {
      return res.status(404).json({
        success: false,
        message: 'Student not found'
      });
    }

    // Create placement result
    const placementResult = new PlacementResult({
      student,
      job,
      company: jobDoc.companyId,
      application,
      resultStatus,
      resultType,
      packageDetails,
      location,
      joiningDate,
      remarks,
      documents: documents || [],
      createdBy: req.user._id,
      createdByRole: req.user.role,
      statusHistory: [{
        status: resultStatus,
        changedBy: req.user._id,
        changedByRole: req.user.role,
        remarks: remarks || 'Initial result created'
      }]
    });

    await placementResult.save();

    // Populate the result for response
    await placementResult.populate([
      { path: 'student', select: 'rollNumber name email branch' },
      { path: 'job', select: 'title position type' },
      { path: 'job.companyId', select: 'name' },
      { path: 'application', select: 'status appliedAt' },
      { path: 'createdBy', select: 'name email' }
    ]);

    res.status(201).json({
      success: true,
      data: { placementResult },
      message: 'Placement result created successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all placement results with filters
// @route   GET /api/placement-results
// @access  Private (Admin, Coordinator, Company)
exports.getPlacementResults = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 10,
      studentId,
      jobId,
      companyId,
      resultStatus,
      resultType,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    const filters = {
      page: parseInt(page),
      limit: parseInt(limit),
      studentId,
      jobId,
      companyId,
      resultStatus,
      resultType
    };

    // Build query
    const query = {};
    if (studentId) query.student = studentId;
    if (jobId) query.job = jobId;
    if (companyId) query.company = companyId;
    if (resultStatus) query.resultStatus = resultStatus;
    if (resultType) query.resultType = resultType;

    // Get total count for pagination
    const total = await PlacementResult.countDocuments(query);

    // Sort options
    const sortOptions = {};
    sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;

    const placementResults = await PlacementResult.find(query)
      .populate('student', 'rollNumber name email branch')
      .populate('job', 'title position type')
      .populate('job.companyId', 'name')
      .populate('application', 'status appliedAt')
      .populate('createdBy', 'name email')
      .populate('updatedBy', 'name email')
      .sort(sortOptions)
      .skip((parseInt(page) - 1) * parseInt(limit))
      .limit(parseInt(limit));

    const pagination = {
      page: parseInt(page),
      limit: parseInt(limit),
      total,
      pages: Math.ceil(total / parseInt(limit))
    };

    res.status(200).json({
      success: true,
      data: { placementResults, pagination },
      message: 'Placement results retrieved successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single placement result
// @route   GET /api/placement-results/:id
// @access  Private (Admin, Coordinator, Company, Student)
exports.getPlacementResult = async (req, res, next) => {
  try {
    const placementResult = await PlacementResult.findById(req.params.id)
      .populate('student', 'rollNumber name email branch')
      .populate('job', 'title position type')
      .populate('job.companyId', 'name')
      .populate('application', 'status appliedAt')
      .populate('statusHistory.changedBy', 'name email')
      .populate('createdBy', 'name email')
      .populate('updatedBy', 'name email');

    if (!placementResult) {
      return res.status(404).json({
        success: false,
        message: 'Placement result not found'
      });
    }

    // Check if user has access to this result
    const user = await User.findById(req.user._id);
    if (user.role === 'student') {
      // Students can only see their own results if they are public
      if (placementResult.student._id.toString() !== req.user._id.toString() || !placementResult.isPublic) {
        return res.status(403).json({
          success: false,
          message: 'Access denied to this placement result'
        });
      }
    } else if (user.role === 'company') {
      // Companies can only see results for their jobs
      const job = await Job.findById(placementResult.job._id);
      if (job.companyId.toString() !== req.user._id.toString()) {
        return res.status(403).json({
          success: false,
          message: 'Access denied to this placement result'
        });
      }
    }
    // Admin and coordinator can see all results

    res.status(200).json({
      success: true,
      data: { placementResult },
      message: 'Placement result retrieved successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update placement result
// @route   PUT /api/placement-results/:id
// @access  Private (Admin, Coordinator, Company)
exports.updatePlacementResult = async (req, res, next) => {
  try {
    const placementResult = await PlacementResult.findById(req.params.id);

    if (!placementResult) {
      return res.status(404).json({
        success: false,
        message: 'Placement result not found'
      });
    }

    // Check if user has permission to update this result
    const user = await User.findById(req.user._id);
    if (user.role === 'company') {
      // Companies can only update results for their jobs
      const job = await Job.findById(placementResult.job);
      if (job.companyId.toString() !== req.user._id.toString()) {
        return res.status(403).json({
          success: false,
          message: 'Access denied. You can only update results for your company jobs'
        });
      }
    }
    // Admin and coordinator can update any result

    const {
      resultStatus,
      resultType,
      packageDetails,
      location,
      joiningDate,
      remarks,
      documents
    } = req.body;

    // Add status change to history
    if (resultStatus && resultStatus !== placementResult.resultStatus) {
      placementResult.statusHistory.push({
        status: resultStatus,
        changedBy: req.user._id,
        changedByRole: req.user.role,
        changedAt: new Date(),
        remarks: remarks || 'Status updated'
      });
    }

    // Update fields
    if (resultStatus) placementResult.resultStatus = resultStatus;
    if (resultType) placementResult.resultType = resultType;
    if (packageDetails) placementResult.packageDetails = packageDetails;
    if (location) placementResult.location = location;
    if (joiningDate) placementResult.joiningDate = joiningDate;
    if (remarks) placementResult.remarks = remarks;
    if (documents) placementResult.documents = documents;

    placementResult.updatedBy = req.user._id;
    placementResult.updatedAt = new Date();

    await placementResult.save();

    // Populate the result for response
    await placementResult.populate([
      { path: 'student', select: 'rollNumber name email branch' },
      { path: 'job', select: 'title position type' },
      { path: 'company', select: 'name' },
      { path: 'updatedBy', select: 'name email' }
    ]);

    res.status(200).json({
      success: true,
      data: { placementResult },
      message: 'Placement result updated successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete placement result
// @route   DELETE /api/placement-results/:id
// @access  Private (Admin, Coordinator, Company)
exports.deletePlacementResult = async (req, res, next) => {
  try {
    const placementResult = await PlacementResult.findById(req.params.id);

    if (!placementResult) {
      return res.status(404).json({
        success: false,
        message: 'Placement result not found'
      });
    }

    // Check if user has permission to delete this result
    const user = await User.findById(req.user._id);
    if (user.role === 'company') {
      // Companies can only delete results for their jobs
      const job = await Job.findById(placementResult.job);
      if (job.companyId.toString() !== req.user._id.toString()) {
        return res.status(403).json({
          success: false,
          message: 'Access denied. You can only delete results for your company jobs'
        });
      }
    }
    // Admin and coordinator can delete any result

    await placementResult.remove();

    res.status(200).json({
      success: true,
      data: null,
      message: 'Placement result deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get placement results for a specific student
// @route   GET /api/placement-results/student/:studentId
// @access  Private (Admin, Coordinator, Company, Student)
exports.getStudentResults = async (req, res, next) => {
  try {
    const { studentId } = req.params;
    const { page = 1, limit = 10 } = req.query;

    // Check if user has access to student results
    const user = await User.findById(req.user._id);
    if (user.role === 'student') {
      // Students can only see their own results
      if (studentId !== req.user._id.toString()) {
        return res.status(403).json({
          success: false,
          message: 'Access denied. You can only view your own results'
        });
      }
    }

    const query = { student: studentId };
    const total = await PlacementResult.countDocuments(query);
    
    const placementResults = await PlacementResult.find(query)
      .populate('student', 'rollNumber name email branch')
      .populate('job', 'title position type')
      .populate('job.companyId', 'name')
      .populate('application', 'status appliedAt')
      .populate('createdBy', 'name email')
      .populate('updatedBy', 'name email')
      .sort({ createdAt: -1 })
      .skip((parseInt(page) - 1) * parseInt(limit))
      .limit(parseInt(limit));

    const pagination = {
      page: parseInt(page),
      limit: parseInt(limit),
      total,
      pages: Math.ceil(total / parseInt(limit))
    };

    res.status(200).json({
      success: true,
      data: { placementResults, pagination },
      message: 'Student placement results retrieved successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get placement results for a specific job
// @route   GET /api/placement-results/job/:jobId
// @access  Private (Admin, Coordinator, Company)
exports.getJobResults = async (req, res, next) => {
  try {
    const { jobId } = req.params;
    const { page = 1, limit = 10 } = req.query;

    // Check if user has access to job results
    const user = await User.findById(req.user._id);
    if (user.role === 'company') {
      // Companies can only see results for their jobs
      const job = await Job.findById(jobId);
      if (!job || job.companyId.toString() !== req.user._id.toString()) {
        return res.status(403).json({
          success: false,
          message: 'Access denied. You can only view results for your company jobs'
        });
      }
    }

    const query = { job: jobId };
    const total = await PlacementResult.countDocuments(query);
    
    const placementResults = await PlacementResult.find(query)
      .populate('student', 'rollNumber name email branch')
      .populate('job', 'title position type')
      .populate('job.companyId', 'name')
      .populate('application', 'status appliedAt')
      .populate('createdBy', 'name email')
      .populate('updatedBy', 'name email')
      .sort({ createdAt: -1 })
      .skip((parseInt(page) - 1) * parseInt(limit))
      .limit(parseInt(limit));

    const pagination = {
      page: parseInt(page),
      limit: parseInt(limit),
      total,
      pages: Math.ceil(total / parseInt(limit))
    };

    res.status(200).json({
      success: true,
      data: { placementResults, pagination },
      message: 'Job placement results retrieved successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Mark placement result as public (for students to view)
// @route   PUT /api/placement-results/:id/make-public
// @access  Private (Admin, Coordinator, Company)
exports.makeResultPublic = async (req, res, next) => {
  try {
    const placementResult = await PlacementResult.findById(req.params.id);

    if (!placementResult) {
      return res.status(404).json({
        success: false,
        message: 'Placement result not found'
      });
    }

    // Check if user has permission to make this result public
    const user = await User.findById(req.user._id);
    if (user.role === 'company') {
      // Companies can only make results public for their jobs
      const job = await Job.findById(placementResult.job);
      if (job.companyId.toString() !== req.user._id.toString()) {
        return res.status(403).json({
          success: false,
          message: 'Access denied. You can only make results public for your company jobs'
        });
      }
    }
    // Admin and coordinator can make any result public

    placementResult.isPublic = true;
    await placementResult.save();

    res.status(200).json({
      success: true,
      data: { placementResult },
      message: 'Placement result made public successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get placement statistics
// @route   GET /api/placement-results/statistics
// @access  Private (Admin, Coordinator, Company)
exports.getPlacementStatistics = async (req, res, next) => {
  try {
    const { companyId, jobId, resultStatus } = req.query;
    
    const matchStage = {};
    if (companyId) matchStage.company = new mongoose.Types.ObjectId(companyId);
    if (jobId) matchStage.job = new mongoose.Types.ObjectId(jobId);
    if (resultStatus) matchStage.resultStatus = resultStatus;

    const statistics = await PlacementResult.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: '$resultStatus',
          count: { $sum: 1 },
          avgPackage: { $avg: '$packageDetails.ctc' }
        }
      },
      {
        $group: {
          _id: null,
          totalResults: { $sum: '$count' },
          statusBreakdown: {
            $push: {
              status: '$_id',
              count: '$count',
              avgPackage: '$avgPackage'
            }
          },
          overallAvgPackage: { $avg: '$avgPackage' }
        }
      }
    ]);

    res.status(200).json({
      success: true,
      data: { statistics: statistics[0] || { totalResults: 0, statusBreakdown: [], overallAvgPackage: 0 } },
      message: 'Placement statistics retrieved successfully'
    });
  } catch (error) {
    next(error);
  }
};
