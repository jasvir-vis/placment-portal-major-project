const mongoose = require('mongoose');

const companyProfileSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  companyName: {
    type: String,
    required: [true, 'Company name is required'],
    trim: true,
    maxlength: [100, 'Company name cannot exceed 100 characters']
  },
  industry: {
    type: String,
    required: [true, 'Industry is required'],
    enum: ['IT', 'Consulting', 'Finance', 'Manufacturing', 'Healthcare', 'Education', 'Retail', 'Other']
  },
  website: {
    type: String,
    match: [/^https?:\/\/.+/, 'Please enter a valid website URL']
  },
  description: {
    type: String,
    required: [true, 'Company description is required'],
    maxlength: [1000, 'Description cannot exceed 1000 characters']
  },
  headquarters: {
    type: String,
    required: [true, 'Headquarters location is required'],
    trim: true
  },
  foundedYear: {
    type: Number,
    min: [1800, 'Founded year must be after 1800'],
    max: [new Date().getFullYear(), 'Founded year cannot be in the future']
  },
  employeeCount: {
    type: String,
    enum: ['1-10', '11-50', '51-200', '201-500', '501-1000', '1000+'],
    required: [true, 'Employee count is required']
  },
  hrContact: {
    name: {
      type: String,
      required: [true, 'HR contact name is required'],
      trim: true
    },
    email: {
      type: String,
      required: [true, 'HR contact email is required'],
      match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
    },
    phone: {
      type: String,
      required: [true, 'HR contact phone is required'],
      match: [/^[6-9]\d{9}$/, 'Please enter a valid 10-digit phone number']
    }
  },
  logo: {
    type: String, // URL to company logo
    default: ''
  },
  verified: {
    type: Boolean,
    default: false
  },
  profileCompleted: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('CompanyProfile', companyProfileSchema);
