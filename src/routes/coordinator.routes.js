const express = require('express');
const router = express.Router();

const {
  getDashboard,
  getAllStudents,
  approveStudent,
  getAllApplications,
  getStudentDetails,
  updateStudentStatus,
  getStatistics,
  addApplicationNote,
  getAllCompanies,
  createCompany,
  updateCompany,
  deleteCompany,
  verifyCompany,
  getAllJobs,
  createJob,
  updateJob,
  deleteJob
} = require('../controllers/coordinator.controller');

const { protect, authorize, checkApproval } = require('../middleware/auth.middleware');

// All routes are protected and require coordinator role
router.use(protect);
router.use(authorize('coordinator'));
router.use(checkApproval(['coordinator'])); // Coordinators can access with pending status

router.get('/dashboard', getDashboard);
router.get('/students', getAllStudents);
router.put('/students/:id/approve', approveStudent);
router.get('/students/:id', getStudentDetails);
router.put('/students/:id/status', updateStudentStatus);
router.get('/applications', getAllApplications);
router.post('/applications/:id/notes', addApplicationNote);
router.get('/statistics', getStatistics);

// Company management routes
router.get('/companies', getAllCompanies);
router.post('/companies', createCompany);
router.put('/companies/:id', updateCompany);
router.delete('/companies/:id', deleteCompany);
router.put('/companies/:id/verify', verifyCompany);

// Job management routes
router.get('/jobs', getAllJobs);
router.post('/jobs', createJob);
router.put('/jobs/:id', updateJob);
router.delete('/jobs/:id', deleteJob);

module.exports = router;
