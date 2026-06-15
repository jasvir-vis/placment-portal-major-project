const express = require('express');
const router = express.Router();

const {
  registerFirstAdmin,
  checkAdminExists,
  getDashboard,
  getAllUsers,
  updateUserStatus,
  deleteUser,
  getAllStudents,
  getAllCompanies,
  getCompanyById,
  verifyCompany,
  getAllJobs,
  getAllApplications,
  downloadResume
} = require('../controllers/admin.controller');

const { protect, authorize } = require('../middleware/auth.middleware');

// Public routes for admin setup (these must be defined before middleware)
router.post('/register-first-admin', registerFirstAdmin);
router.get('/check-admin', checkAdminExists);

// Apply authentication and authorization middleware to all subsequent routes
router.use(protect);
router.use(authorize('admin'));

// Protected routes requiring admin role
router.get('/dashboard', getDashboard);
router.get('/users', getAllUsers);
router.put('/users/:id/status', updateUserStatus);
router.delete('/users/:id', deleteUser);
router.get('/students', getAllStudents);
router.get('/companies', getAllCompanies);
router.get('/companies/:id', getCompanyById);
router.put('/companies/:id/verify', verifyCompany);
router.get('/jobs', getAllJobs);
router.get('/applications', getAllApplications);
router.get('/resume/:studentId', downloadResume);

module.exports = router;
