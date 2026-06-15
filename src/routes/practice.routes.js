const express = require('express');
const router = express.Router();

const {
  createPractice,
  getAllPractice,
  getPracticeById,
  updatePractice,
  deletePractice,
  getCategories,
  getTypes,
  searchPractice
} = require('../controllers/practice.controller');

const { protect, authorize } = require('../middleware/auth.middleware');

// Public routes
router.get('/', getAllPractice);
router.get('/categories', getCategories);
router.get('/types', getTypes);
router.get('/search', searchPractice);
router.get('/:id', getPracticeById);

// Protected admin routes
router.post('/', protect, authorize('admin'), createPractice);
router.put('/:id', protect, authorize('admin'), updatePractice);
router.delete('/:id', protect, authorize('admin'), deletePractice);

module.exports = router;
