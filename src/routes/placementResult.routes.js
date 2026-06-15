const express = require('express');
const router = express.Router();
const {
  createPlacementResult,
  getPlacementResults,
  getPlacementResult,
  updatePlacementResult,
  deletePlacementResult,
  getStudentResults,
  getJobResults,
  makeResultPublic,
  getPlacementStatistics
} = require('../controllers/placementResult.controller');

// Import middleware
const { protect, authorize } = require('../middleware/auth.middleware');

// Public routes (for students to view public results)
router.get('/student/:studentId', protect, getStudentResults);

// Protected routes
router.use(protect); // All routes below require authentication

// Routes for all authenticated users
router.get('/', authorize('admin', 'coordinator', 'company'), getPlacementResults);
router.get('/statistics', authorize('admin', 'coordinator', 'company'), getPlacementStatistics);
router.get('/job/:jobId', authorize('admin', 'coordinator', 'company'), getJobResults);

// Routes for specific result operations
router.get('/:id', protect, getPlacementResult);
router.post('/', authorize('admin', 'coordinator', 'company'), createPlacementResult);
router.put('/:id', authorize('admin', 'coordinator', 'company'), updatePlacementResult);
router.delete('/:id', authorize('admin', 'coordinator', 'company'), deletePlacementResult);
router.put('/:id/make-public', authorize('admin', 'coordinator', 'company'), makeResultPublic);

module.exports = router;
