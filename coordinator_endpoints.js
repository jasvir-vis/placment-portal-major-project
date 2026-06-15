// Additional coordinator endpoints to add to coordinator.controller.js

// @desc    Create company
// @route   POST /api/coordinator/companies
// @access  Private/Coordinator
exports.createCompany = async (req, res, next) => {
  try {
    const {
      name,
      email,
      phone,
      location,
      website,
      description,
      industry,
      size,
      foundedYear
    } = req.body;

    const company = new Company({
      name,
      email,
      phone,
      location,
      website,
      description,
      industry,
      size,
      foundedYear,
      verificationStatus: 'Pending'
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
      name,
      email,
      phone,
      location,
      website,
      description,
      industry,
      size,
      foundedYear
    } = req.body;

    const company = await Company.findByIdAndUpdate(
      req.params.id,
      {
        name,
        email,
        phone,
        location,
        website,
        description,
        industry,
        size,
        foundedYear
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
    const company = await Company.findByIdAndDelete(req.params.id);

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
    const company = await Company.findByIdAndUpdate(
      req.params.id,
      { verificationStatus: 'Verified' },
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
