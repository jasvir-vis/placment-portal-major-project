const express = require('express');
const router = express.Router();

const { getCompanyById, getAllCompanies } = require('../controllers/public.controller');

// Public routes that don't require authentication
router.get('/companies/:id', getCompanyById);
router.get('/companies', getAllCompanies);

module.exports = router;
