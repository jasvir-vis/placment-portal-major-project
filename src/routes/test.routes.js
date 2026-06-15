const express = require('express');
const router = express.Router();

// Test public endpoint
router.get('/test', (req, res) => {
  res.json({
    success: true,
    message: 'Test endpoint working',
    timestamp: new Date()
  });
});

module.exports = router;
