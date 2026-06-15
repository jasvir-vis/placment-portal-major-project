const StudentProfile = require('../models/StudentProfile');
const Job = require('../models/Job');
const Application = require('../models/Application');
const Practice = require('../models/Practice');

// @desc    Get student dashboard
// @route   GET /api/student/dashboard
// @access  Private/Student
exports.getDashboard = async (req, res, next) => {
  try {
    const student = await StudentProfile.findOne({ userId: req.user._id })
      .populate('userId', 'name email status');

    if (!student) {
      // Return default data for students without profiles
      return res.status(200).json({
        success: true,
        data: {
          profile: null,
          stats: {
            totalApplications: 0,
            applied: 0,
            shortlisted: 0,
            selected: 0,
            rejected: 0
          },
          recentApplications: [],
          eligibleJobs: 0,
          selectedJobs: [],
          message: 'Please complete your profile to access full dashboard features'
        },
        message: 'Dashboard data retrieved (profile not created yet)'
      });
    }

    // Get application statistics
    const applicationStats = await Application.aggregate([
      { $match: { studentId: student._id } },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    // Get recent applications
    const recentApplications = await Application.find({ studentId: student._id })
      .populate('jobId', 'title companyName salary deadline')
      .sort({ appliedAt: -1 })
      .limit(5);

    // Get eligible jobs count
    const eligibleJobs = await Job.countDocuments({
      status: 'Active',
      deadline: { $gt: new Date() },
      'eligibility.minCGPA': { $lte: student.cgpa },
      'eligibility.branches': student.branch,
      'eligibility.maxBacklogs': { $gte: student.backlogs }
    });

    // Get selected jobs
    const selectedJobs = await Application.find({ 
      studentId: student._id, 
      status: 'Selected' 
    }).populate('jobId', 'title companyName salary');

    res.status(200).json({
      success: true,
      data: {
        student,
        applicationStats,
        recentApplications,
        eligibleJobs,
        selectedJobs
      },
      message: 'Dashboard data retrieved successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create or update student profile
// @route   POST /api/student/profile
// @route   PUT /api/student/profile
// @access  Private/Student
exports.updateProfile = async (req, res, next) => {
  try {
    const {
      rollNumber,
      branch,
      year,
      semester,
      cgpa,
      tenthPercentage,
      twelfthPercentage,
      skills,
      phone,
      address,
      backlogs
    } = req.body;

    let profile = await StudentProfile.findOne({ userId: req.user._id });

    if (profile) {
      // Update existing profile
      profile = await StudentProfile.findOneAndUpdate(
        { userId: req.user._id },
        {
          rollNumber,
          branch,
          year,
          semester,
          cgpa,
          tenthPercentage,
          twelfthPercentage,
          skills,
          phone,
          address,
          backlogs,
          profileCompleted: true
        },
        { new: true, runValidators: true }
      );
    } else {
      // Create new profile
      profile = await StudentProfile.create({
        userId: req.user._id,
        rollNumber,
        branch,
        year,
        semester,
        cgpa,
        tenthPercentage,
        twelfthPercentage,
        skills,
        phone,
        address,
        backlogs,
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

// @desc    Get student profile
// @route   GET /api/student/profile
// @access  Private/Student
exports.getProfile = async (req, res, next) => {
  try {
    const profile = await StudentProfile.findOne({ userId: req.user._id })
      .populate('userId', 'name email status');

    if (!profile) {
      // Return default profile data
      return res.status(200).json({
        success: true,
        data: {
          userId: req.user._id,
          rollNumber: '',
          branch: '',
          year: '',
          cgpa: 0,
          backlogs: 0,
          skills: [],
          phone: '',
          address: '',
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

// @desc    Get eligible jobs
// @route   GET /api/student/jobs
// @access  Private/Student
exports.getJobs = async (req, res, next) => {
  try {
    console.log('=== STUDENT JOBS DEBUG ===');
    console.log('Fetching jobs for student:', req.user._id);
    
    const student = await StudentProfile.findOne({ userId: req.user._id });
    
    if (!student) {
      console.log('Student profile not found for user:', req.user._id);
      return res.status(404).json({
        success: false,
        message: 'Student profile not found'
      });
    }

    console.log('Student profile found:', {
      cgpa: student.cgpa,
      branch: student.branch,
      backlogs: student.backlogs,
      year: student.year,
      semester: student.semester
    });

    const { page = 1, limit = 10, search, type, location } = req.query;

    // Build eligibility query - more flexible approach
    let query = {
      status: 'Active',
      deadline: { $gt: new Date() }
    };

    // Only add eligibility filters if they exist in jobs and student has the required fields
    console.log('Building eligibility query with student data:', {
      studentCGPA: student.cgpa,
      studentBranch: student.branch,
      studentBacklogs: student.backlogs
    });

    // Add eligibility criteria only if student has the required profile fields
    if (student.cgpa !== undefined && student.cgpa !== null) {
      query.$or = query.$or || [];
      query.$or.push({
        'eligibility.minCGPA': { $lte: student.cgpa }
      });
    }

    if (student.branch !== undefined && student.branch !== null) {
      query.$or = query.$or || [];
      query.$or.push({
        'eligibility.branches': student.branch
      });
    }

    if (student.backlogs !== undefined && student.backlogs !== null) {
      query.$or = query.$or || [];
      query.$or.push({
        'eligibility.maxBacklogs': { $gte: student.backlogs }
      });
    }

    // If no eligibility filters can be applied, get all active jobs
    if (!query.$or || query.$or.length === 0) {
      delete query.$or;
    }

    console.log('Eligibility query built:', query);

    // Add search filters
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { companyName: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    if (type) query.type = type;
    if (location) query.location = { $regex: location, $options: 'i' };

    // First, let's check all active jobs and their eligibility
    const allActiveJobs = await Job.find({ status: 'Active', deadline: { $gt: new Date() } });
    console.log('Total active jobs found:', allActiveJobs.length);
    
    allActiveJobs.forEach((job, index) => {
      console.log(`Job ${index + 1}:`, {
        title: job.title,
        eligibility: job.eligibility,
        deadline: job.deadline
      });
    });

    // Get jobs with eligibility filter
    const jobs = await Job.find(query)
      .populate('companyId', 'companyName industry website description headquarters foundedYear employeeCount verified')
      .sort({ deadline: 1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    // Get applied job IDs to mark them
    const appliedJobs = await Application.find({ studentId: student._id })
      .distinct('jobId');

    // Mark jobs as applied
    const jobsWithApplicationStatus = jobs.map(job => ({
      ...job.toObject(),
      applied: appliedJobs.includes(job._id)
    }));

    const total = await Job.countDocuments(query);

    console.log('Filtered jobs found:', jobs.length);
    console.log('Jobs with application status:', jobsWithApplicationStatus.length);
    
    res.status(200).json({
      success: true,
      data: {
        jobs: jobsWithApplicationStatus,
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

// @desc    Apply for job
// @route   POST /api/student/apply/:jobId
// @access  Private/Student
exports.applyJob = async (req, res, next) => {
  try {
    const student = await StudentProfile.findOne({ userId: req.user._id });
    
    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student profile not found'
      });
    }

    const job = await Job.findById(req.params.jobId);
    const { resume } = req.body; // Get resume from request body

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }

    // Check if deadline has passed
    if (new Date() > job.deadline) {
      return res.status(400).json({
        success: false,
        message: 'Application deadline has passed'
      });
    }

    // Check eligibility
    if (student.cgpa < job.eligibility.minCGPA) {
      return res.status(400).json({
        success: false,
        message: 'You do not meet the minimum CGPA requirement'
      });
    }

    // Check if student's branch is eligible for this job
    if (!job.eligibility.branches.includes(student.branch)) {
      return res.status(400).json({
        success: false,
        message: `Your branch (${student.branch}) is not eligible for this job. Eligible branches: ${job.eligibility.branches.join(', ')}`
      });
    }

    if (student.backlogs > job.eligibility.maxBacklogs) {
      return res.status(400).json({
        success: false,
        message: 'You have more backlogs than allowed'
      });
    }

    // Check if already applied
    const existingApplication = await Application.findOne({
      studentId: student._id,
      jobId: job._id
    });

    if (existingApplication) {
      return res.status(400).json({
        success: false,
        message: 'You have already applied for this job'
      });
    }

    // Create application
    const application = await Application.create({
      studentId: student._id,
      jobId: job._id,
      companyId: job.companyId,
      resume: resume || student.resume || ''
    });

    // Update job application count
    await Job.findByIdAndUpdate(job._id, {
      $inc: { applicationCount: 1 }
    });

    res.status(201).json({
      success: true,
      data: application,
      message: 'Application submitted successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Apply for job with comprehensive student data
// @route   POST /api/student/apply
// @access  Private/Student
exports.applyJobComprehensive = async (req, res, next) => {
  try {
    const student = await StudentProfile.findOne({ userId: req.user._id })
      .populate('userId', 'name email status');
    
    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student profile not found'
      });
    }

    const { jobId, studentData, coverLetter, resumeOption, resumeUrl } = req.body;

    if (!jobId) {
      return res.status(400).json({
        success: false,
        message: 'Job ID is required'
      });
    }

    const job = await Job.findById(jobId);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }

    // Check if deadline has passed
    if (job.deadline && new Date() > job.deadline) {
      return res.status(400).json({
        success: false,
        message: 'Application deadline has passed'
      });
    }

    // Check eligibility based on provided student data or profile data
    const cgpa = studentData?.cgpa || student.cgpa;
    const branch = studentData?.branch || student.branch;
    const backlogs = studentData?.backlogs || student.backlogs;

    if (cgpa < job.eligibility.minCGPA) {
      return res.status(400).json({
        success: false,
        message: 'You do not meet the minimum CGPA requirement'
      });
    }

    // Check if student's branch is eligible for this job
    if (!job.eligibility.branches.includes(branch)) {
      return res.status(400).json({
        success: false,
        message: `Your branch (${branch}) is not eligible for this job. Eligible branches: ${job.eligibility.branches.join(', ')}`
      });
    }

    if (backlogs > (job.eligibility.maxBacklogs || 0)) {
      return res.status(400).json({
        success: false,
        message: 'You have more backlogs than allowed'
      });
    }

    // Check if already applied
    const existingApplication = await Application.findOne({
      studentId: student._id,
      jobId: job._id
    });

    if (existingApplication) {
      return res.status(400).json({
        success: false,
        message: 'You have already applied for this job'
      });
    }

    // Update student profile with provided data if different
    if (studentData) {
      const updateData = {};
      
      if (studentData.name && studentData.name !== student.userId.name) {
        await require('../models/User').findByIdAndUpdate(student.userId._id, { name: studentData.name });
      }
      
      if (studentData.phone && studentData.phone !== student.phone) {
        updateData.phone = studentData.phone;
      }
      
      if (studentData.skills && studentData.skills.length > 0) {
        updateData.skills = studentData.skills;
      }
      
      if (Object.keys(updateData).length > 0) {
        await StudentProfile.findByIdAndUpdate(student._id, updateData);
      }
    }

    // Determine resume URL
    let finalResumeUrl = student.resume || '';
    if (resumeOption === 'new' && resumeUrl) {
      finalResumeUrl = resumeUrl;
    } else if (resumeOption === 'current') {
      finalResumeUrl = student.resume || '';
    }

    // Create application with comprehensive data
    const application = await Application.create({
      studentId: student._id,
      jobId: job._id,
      companyId: job.companyId,
      resume: finalResumeUrl,
      // Store application-specific data
      applicationData: {
        studentData: studentData,
        coverLetter: coverLetter,
        resumeOption: resumeOption,
        appliedAt: new Date()
      }
    });

    // Update job application count
    await Job.findByIdAndUpdate(job._id, {
      $inc: { applicationCount: 1 }
    });

    // Populate application data for response
    const populatedApplication = await Application.findById(application._id)
      .populate('studentId', 'rollNumber branch year cgpa backlogs phone skills')
      .populate('jobId', 'title type location salary companyName')
      .populate('studentId.userId', 'name email');

    res.status(201).json({
      success: true,
      data: populatedApplication,
      message: 'Application submitted successfully'
    });
  } catch (error) {
    console.error('Error in applyJobComprehensive:', error);
    next(error);
  }
};

// @desc    Get application history
// @route   GET /api/student/applications
// @access  Private/Student
exports.getApplications = async (req, res, next) => {
  try {
    const student = await StudentProfile.findOne({ userId: req.user._id });
    
    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student profile not found'
      });
    }

    const { page = 1, limit = 10, status } = req.query;

    // Build query
    const query = { studentId: student._id };
    if (status) query.status = status;

    const applications = await Application.find(query)
      .populate('jobId', 'title companyName salary type location deadline')
      .populate('companyId', 'companyName industry website description headquarters foundedYear employeeCount verified')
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

// @desc    Get results (selected jobs)
// @route   GET /api/student/results
// @access  Private/Student
exports.getResults = async (req, res, next) => {
  try {
    const student = await StudentProfile.findOne({ userId: req.user._id });
    
    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student profile not found'
      });
    }

    const results = await Application.find({
      studentId: student._id,
      status: 'Selected'
    })
      .populate('jobId', 'title companyName salary type location')
      .populate('companyId', 'companyName')
      .sort({ lastUpdated: -1 });

    res.status(200).json({
      success: true,
      data: results
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Upload resume
// @route   POST /api/student/upload-resume
// @access  Private/Student
exports.uploadResume = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded'
      });
    }

    // Here you would typically upload the file to a cloud storage service
    // For now, we'll just save the file path
    const resumeUrl = `/uploads/resumes/${req.file.filename}`;

    // Update student profile with resume URL
    const student = await StudentProfile.findOneAndUpdate(
      { userId: req.user._id },
      { resume: resumeUrl },
      { new: true }
    );

    res.status(200).json({
      success: true,
      data: {
        resumeUrl: resumeUrl
      },
      message: 'Resume uploaded successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get practice materials
// @route   GET /api/student/practice
// @access  Private/Student
exports.getPractice = async (req, res, next) => {
  try {
    const { type, difficulty, category, page = 1, limit = 10 } = req.query;

    // Build query
    const query = { isActive: true };
    if (type) query.type = type;
    if (difficulty) query.difficulty = difficulty;
    if (category) query.category = category;

    const practiceMaterials = await Practice.find(query)
      .populate('addedBy', 'name')
      .populate('completedBy.studentId', 'userId')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Practice.countDocuments(query);

    res.status(200).json({
      success: true,
      data: {
        practice: practiceMaterials,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      },
      message: 'Practice materials retrieved successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Mark practice as completed
// @route   POST /api/student/practice/:practiceId/complete
// @access  Private/Student
exports.completePractice = async (req, res, next) => {
  try {
    console.log('=== BACKEND: RECEIVED PRACTICE COMPLETION ===');
    console.log('Request body:', req.body);
    console.log('User ID:', req.user._id);
    
    const student = await StudentProfile.findOne({ userId: req.user._id });
    const { score, answers, correctAnswers, totalQuestions } = req.body;
    
    console.log('Found student:', student ? 'Yes' : 'No');
    console.log('Score:', score);
    console.log('Answers array length:', answers?.length || 0);
    console.log('Correct answers:', correctAnswers);
    console.log('Total questions:', totalQuestions);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student profile not found'
      });
    }

    const practice = await Practice.findById(req.params.practiceId);

    if (!practice) {
      return res.status(404).json({
        success: false,
        message: 'Practice material not found'
      });
    }

    // Check if already completed
    const alreadyCompleted = practice.completedBy.some(
      completion => completion.studentId.toString() === student._id.toString()
    );

    if (alreadyCompleted) {
      return res.status(400).json({
        success: false,
        message: 'Practice already completed'
      });
    }

    // Prepare completion data with detailed answers
    const completionData = {
      studentId: student._id,
      completedAt: new Date(),
      score: score || 0,
      correctAnswers: correctAnswers || 0,
      totalQuestions: totalQuestions || 0,
      answers: []
    };

    // Add detailed answers if provided
    if (answers && Array.isArray(answers)) {
      completionData.answers = answers.map(answer => ({
        questionId: answer.questionId,
        questionText: answer.questionText,
        studentAnswer: answer.studentAnswer,
        correctAnswer: answer.correctAnswer,
        isCorrect: answer.isCorrect,
        answeredAt: new Date()
      }));
    }

    // Add completion
    console.log('Adding completion data:', completionData);
    practice.completedBy.push(completionData);

    console.log('Saving practice...');
    await practice.save();
    console.log('Practice saved successfully!');

    console.log('Total completions now:', practice.completedBy.length);
    console.log('Latest completion:', practice.completedBy[practice.completedBy.length - 1]);

    res.status(200).json({
      success: true,
      message: 'Practice marked as completed',
      data: {
        completionId: practice.completedBy[practice.completedBy.length - 1]._id
      }
    });
  } catch (error) {
    next(error);
  }
};
