const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/resumes/');
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const fileFilter = (req, file, cb) => {
  // Accept only pdf, doc, and docx files
  if (file.mimetype === 'application/pdf' || 
      file.mimetype === 'application/msword' || 
      file.mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only PDF, DOC, and DOCX files are allowed.'), false);
  }
};

const upload = multer({ 
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  }
});

const {
  getDashboard,
  updateProfile,
  getProfile,
  getJobs,
  applyJob,
  applyJobComprehensive,
  getApplications,
  getResults,
  getPractice,
  completePractice,
  uploadResume
} = require('../controllers/student.controller');

const { protect, authorize, checkApproval, checkProfileCompletion } = require('../middleware/auth.middleware');

// All routes are protected and require student role
router.use(protect);
router.use(authorize('student'));
router.use(checkApproval(['student'])); // Students can access with pending status

router.get('/dashboard', getDashboard);
router.post('/profile', updateProfile);
router.put('/profile', updateProfile);
router.get('/profile', getProfile);
router.get('/jobs', getJobs);
router.post('/apply/:jobId', checkProfileCompletion('student'), applyJob);
router.post('/apply', checkProfileCompletion('student'), applyJobComprehensive);
router.post('/upload-resume', upload.single('resume'), uploadResume);
router.get('/applications', getApplications);
router.get('/results', getResults);
router.get('/practice', getPractice);
router.post('/practice/:practiceId/complete', completePractice);

module.exports = router;
