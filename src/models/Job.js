const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Job title is required'],
    trim: true,
    maxlength: [100, 'Job title cannot exceed 100 characters']
  },
  description: {
    type: String,
    required: [true, 'Job description is required'],
    maxlength: [2000, 'Description cannot exceed 2000 characters']
  },
  companyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'CompanyProfile',
    required: [true, 'Company ID is required']
  },
  companyName: {
    type: String,
    required: [true, 'Company name is required'],
    trim: true
  },
  type: {
    type: String,
    enum: ['Full Time', 'Internship', 'Part Time', 'Contract'],
    default: 'Full Time'
  },
  location: {
    type: String,
    required: [true, 'Job location is required'],
    trim: true
  },
  salary: {
    type: String,
    required: [true, 'Salary/package is required'],
    trim: true
  },
  eligibility: {
    minCGPA: {
      type: Number,
      required: [true, 'Minimum CGPA is required'],
      min: [0, 'CGPA cannot be less than 0'],
      max: [10, 'CGPA cannot be more than 10']
    },
    maxBacklogs: {
      type: Number,
      default: 0,
      min: [0, 'Backlogs cannot be negative']
    },
    branches: [{
      type: String,
      trim: true
    }],
    year: [{
      type: String,
      enum: ['1st', '2nd', '3rd', '4th']
    }],
    skills: [{
      type: String,
      trim: true
    }],
    tenthPercentage: {
      type: Number,
      min: [0, 'Percentage cannot be less than 0'],
      max: [100, 'Percentage cannot be more than 100']
    },
    twelfthPercentage: {
      type: Number,
      min: [0, 'Percentage cannot be less than 0'],
      max: [100, 'Percentage cannot be more than 100']
    }
  },
  deadline: {
    type: Date,
    required: [true, 'Application deadline is required']
  },
  driveDate: {
    type: Date,
    required: [true, 'Drive date is required']
  },
  status: {
    type: String,
    enum: ['Active', 'Closed', 'Draft'],
    default: 'Active'
  },
  applicationCount: {
    type: Number,
    default: 0
  },
  positionsAvailable: {
    type: Number,
    required: [true, 'Number of positions is required'],
    min: [1, 'At least 1 position must be available']
  },
  jobDescription: {
    type: String,
    trim: true
  },
  selectionProcess: [{
    type: String,
    trim: true
  }],
  requirements: [{
    type: String,
    trim: true
  }],
  benefits: [{
    type: String,
    trim: true
  }]
}, {
  timestamps: true
});

// Index for better query performance
jobSchema.index({ companyId: 1, status: 1 });
jobSchema.index({ deadline: 1 });
jobSchema.index({ 'eligibility.branches': 1 });

module.exports = mongoose.model('Job', jobSchema);
