const express = require('express');
const router = express.Router();

const {
  getDashboard,
  updateProfile,
  getProfile,
  createJob,
  getJobs,
  updateJob,
  deleteJob,
  getApplicants,
  updateApplicationStatus,
  getAllApplications,
  downloadResume
} = require('../controllers/company.controller');

const { protect, authorize, checkApproval, checkProfileCompletion } = require('../middleware/auth.middleware');

// All routes are protected and require company role
router.use(protect);
router.use(authorize('company'));
router.use(checkApproval(['company'])); // Companies can access with pending status

router.get('/dashboard', getDashboard);
router.post('/profile', updateProfile);
router.put('/profile', updateProfile);
router.get('/profile', getProfile);
router.post('/jobs', checkProfileCompletion('company'), createJob);
router.get('/jobs', getJobs);
router.put('/jobs/:id', updateJob);
router.delete('/jobs/:id', deleteJob);
router.get('/jobs/:id/applicants', getApplicants);
router.put('/applications/:id/status', updateApplicationStatus);
router.get('/applications', getAllApplications);
router.get('/resume/:studentId', downloadResume);

module.exports = router;
