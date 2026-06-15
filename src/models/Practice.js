const mongoose = require('mongoose');

const practiceSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true,
    maxlength: [200, 'Title cannot exceed 200 characters']
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
    maxlength: [2000, 'Description cannot exceed 2000 characters']
  },
  type: {
    type: String,
    enum: ['Aptitude', 'Coding', 'Technical', 'Interview', 'GD', 'Resume', 'Other'],
    required: [true, 'Type is required']
  },
  difficulty: {
    type: String,
    enum: ['Easy', 'Medium', 'Hard'],
    default: 'Medium'
  },
  link: {
    type: String,
    required: [true, 'Link is required'],
    trim: true
  },
  category: {
    type: String,
    enum: ['Quantitative', 'Logical Reasoning', 'Verbal', 'Data Structures', 'Algorithms', 'Web Development', 'Mobile Development', 'Database', 'System Design', 'Other'],
    default: 'Other'
  },
  tags: [{
    type: String,
    trim: true
  }],
  duration: {
    type: String, // e.g., "30 minutes", "1 hour"
    trim: true
  },
  questions: [{
    question: {
      type: String,
      required: true,
      trim: true
    },
    options: [{
      type: String,
      trim: true
    }],
    correctAnswer: {
      type: String,
      required: true,
      trim: true
    },
    explanation: {
      type: String,
      trim: true
    }
  }],
  resources: [{
    title: {
      type: String,
      required: true,
      trim: true
    },
    link: {
      type: String,
      required: true,
      trim: true
    },
    type: {
      type: String,
      enum: ['PDF', 'Video', 'Website', 'Other'],
      default: 'Website'
    }
  }],
  addedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Added by is required']
  },
  isActive: {
    type: Boolean,
    default: true
  },
  views: {
    type: Number,
    default: 0
  },
  completedBy: [{
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'StudentProfile'
    },
    completedAt: {
      type: Date,
      default: Date.now
    },
    score: {
      type: Number,
      min: [0, 'Score cannot be negative'],
      max: [100, 'Score cannot exceed 100']
    },
    correctAnswers: {
      type: Number,
      default: 0
    },
    totalQuestions: {
      type: Number,
      default: 0
    },
    answers: [{
      questionId: {
        type: mongoose.Schema.Types.ObjectId,
        required: true
      },
      questionText: {
        type: String,
        required: true
      },
      studentAnswer: {
        type: String,
        required: true
      },
      correctAnswer: {
        type: String,
        required: true
      },
      isCorrect: {
        type: Boolean,
        required: true
      },
      answeredAt: {
        type: Date,
        default: Date.now
      }
    }]
  }]
}, {
  timestamps: true
});

// Index for better query performance
practiceSchema.index({ type: 1, isActive: 1 });
practiceSchema.index({ difficulty: 1, isActive: 1 });
practiceSchema.index({ category: 1, isActive: 1 });

module.exports = mongoose.model('Practice', practiceSchema);
