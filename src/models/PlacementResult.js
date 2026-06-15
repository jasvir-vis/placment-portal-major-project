const mongoose = require('mongoose');

const placementResultSchema = new mongoose.Schema({
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'StudentProfile',
    required: true
  },
  job: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Job',
    required: true
  },
  company: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Company',
    required: true
  },
  application: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Application',
    required: true
  },
  resultStatus: {
    type: String,
    enum: ['Not Processed', 'Under Review', 'Selected', 'Rejected', 'On Hold', 'Offer Extended', 'Offer Accepted', 'Offer Declined'],
    default: 'Not Processed'
  },
  resultType: {
    type: String,
    enum: ['Campus Placement', 'Pool Campus', 'Off Campus', 'Internship', 'Full Time', 'Contract'],
    default: 'Campus Placement'
  },
  packageDetails: {
    ctc: {
      type: Number,
      default: 0
    },
    base: {
      type: Number,
      default: 0
    },
    variable: {
      type: Number,
      default: 0
    },
    bonus: {
      type: Number,
      default: 0
    },
    currency: {
      type: String,
      enum: ['LPA', 'USD', 'EUR'],
      default: 'LPA'
    }
  },
  location: {
    type: String,
    default: ''
  },
  joiningDate: {
    type: Date,
    default: null
  },
  remarks: {
    type: String,
    default: ''
  },
  documents: [{
    name: {
      type: String,
      required: true
    },
    url: {
      type: String,
      required: true
    },
    type: {
      type: String,
      enum: ['Offer Letter', 'Joining Letter', 'Other'],
      default: 'Other'
    },
    uploadedAt: {
      type: Date,
      default: Date.now
    }
  }],
  statusHistory: [{
    status: {
      type: String,
      enum: ['Not Processed', 'Under Review', 'Selected', 'Rejected', 'On Hold', 'Offer Extended', 'Offer Accepted', 'Offer Declined'],
      required: true
    },
    changedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    changedByRole: {
      type: String,
      enum: ['admin', 'coordinator', 'company'],
      required: true
    },
    changedAt: {
      type: Date,
      default: Date.now
    },
    remarks: {
      type: String,
      default: ''
    }
  }],
  isActive: {
    type: Boolean,
    default: true
  },
  isPublic: {
    type: Boolean,
    default: false
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  createdByRole: {
    type: String,
    enum: ['admin', 'coordinator', 'company'],
    required: true
  },
  updatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Indexes for better performance
placementResultSchema.index({ student: 1, job: 1 });
placementResultSchema.index({ resultStatus: 1 });
placementResultSchema.index({ company: 1 });
placementResultSchema.index({ application: 1 });
placementResultSchema.index({ createdAt: -1 });

// Static methods
placementResultSchema.statics.findByStudent = function(studentId) {
  return this.find({ student: studentId })
    .populate('student', 'rollNumber name email branch')
    .populate('job', 'title position type')
    .populate('company', 'name')
    .sort({ createdAt: -1 });
};

placementResultSchema.statics.findByJob = function(jobId) {
  return this.find({ job: jobId })
    .populate('student', 'rollNumber name email branch')
    .populate('job', 'title position type')
    .populate('company', 'name')
    .sort({ createdAt: -1 });
};

placementResultSchema.statics.findByCompany = function(companyId) {
  return this.find({ company: companyId })
    .populate('student', 'rollNumber name email branch')
    .populate('job', 'title position type')
    .sort({ createdAt: -1 });
};

placementResultSchema.statics.findWithFilters = function(filters = {}) {
  const query = {};
  
  if (filters.studentId) {
    query.student = filters.studentId;
  }
  
  if (filters.jobId) {
    query.job = filters.jobId;
  }
  
  if (filters.companyId) {
    query.company = filters.companyId;
  }
  
  if (filters.resultStatus) {
    query.resultStatus = filters.resultStatus;
  }
  
  if (filters.resultType) {
    query.resultType = filters.resultType;
  }
  
  return this.find(query)
    .populate('student', 'rollNumber name email branch')
    .populate('job', 'title position type')
    .populate('company', 'name')
    .populate('createdBy', 'name email')
    .sort({ createdAt: -1 })
    .limit(filters.limit || 10)
    .skip((filters.page || 1 - 1) * (filters.limit || 10));
};

// Instance methods
placementResultSchema.methods.addStatusHistory = function(status, userId, userRole, remarks = '') {
  this.statusHistory.push({
    status,
    changedBy: userId,
    changedByRole: userRole,
    changedAt: new Date(),
    remarks
  });
  this.resultStatus = status;
  return this.save();
};

placementResultSchema.methods.markAsPublic = function() {
  this.isPublic = true;
  return this.save();
};

module.exports = mongoose.model('PlacementResult', placementResultSchema);
