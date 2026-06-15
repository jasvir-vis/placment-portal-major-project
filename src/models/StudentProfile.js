const mongoose = require('mongoose');

const studentProfileSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  rollNumber: {
    type: String,
    required: [true, 'Roll number is required'],
    unique: true,
    uppercase: true
  },
  branch: {
    type: String,
    required: [true, 'Branch is required'],
    enum: [
      // Engineering
      'Computer Science & Engineering',
      'Computer Science & Artificial Intelligence',
      'Civil Engineering',
      'Electrical Engineering',
      'Mechanical Engineering',
      'Civil Engineering (with different specialization)',
      'Solar Power Systems',
      
      // Sciences
      'Agriculture',
      'Molecular Biology and Biochemistry',
      'Biotechnology',
      'Botany',
      'Chemistry',
      'Food science & Technology',
      'Microbiology',
      'Mathematics',
      'Physics',
      'Zoology',
      'Pharmacy',
      'MLT',
      
      // Humanities, Law, Social Science and Education
      'B.Sc.-B.Ed. (4 year Integrated)',
      'B.A.-B.Ed. (4 year Integrated)',
      'BA-LLB (5 year Integrated)',
      'BA English',
      'BJMC',
      'MA English',
      'MA Psychology',
      
      // Commerce, Business Management & Economics
      'B.Com',
      'BBA',
      'B.Sc. Economics',
      'M.Com',
      'MBA',
      
      // Computer Science and Applications
      'BCA',
      'B.Sc. Computer Science',
      'MCA',
      'M.Sc. Computer Science',
      'CSA', // Computer Science and Applications
      'M.Sc. Computer Science',
      
      // Sports and Physical Education
      'Sports and Physical Education'
    ]
  },
  year: {
    type: String,
    required: [true, 'Year is required'],
    enum: ['1st', '2nd', '3rd', '4th']
  },
  semester: {
    type: String,
    required: [true, 'Semester is required'],
    enum: ['1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th']
  },
  cgpa: {
    type: Number,
    required: [true, 'CGPA is required'],
    min: [0, 'CGPA cannot be less than 0'],
    max: [10, 'CGPA cannot be more than 10']
  },
  tenthPercentage: {
    type: Number,
    required: [true, '10th percentage is required'],
    min: [0, 'Percentage cannot be less than 0'],
    max: [100, 'Percentage cannot be more than 100']
  },
  twelfthPercentage: {
    type: Number,
    required: [true, '12th percentage is required'],
    min: [0, 'Percentage cannot be less than 0'],
    max: [100, 'Percentage cannot be more than 100']
  },
  skills: [{
    type: String,
    trim: true
  }],
  resume: {
    type: String, // URL to resume file
    default: ''
  },
  phone: {
    type: String,
    required: [true, 'Phone number is required'],
    match: [/^[6-9]\d{9}$/, 'Please enter a valid 10-digit phone number']
  },
  address: {
    type: String,
    required: [true, 'Address is required'],
    trim: true
  },
  backlogs: {
    type: Number,
    default: 0,
    min: [0, 'Backlogs cannot be negative']
  },
  placed: {
    type: Boolean,
    default: false
  },
  placedCompany: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Company'
  },
  profileCompleted: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('StudentProfile', studentProfileSchema);
