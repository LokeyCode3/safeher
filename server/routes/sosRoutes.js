const express = require('express');
const router = express.Router();
const { createSOS, updateLocation, resolveSOS, getActiveSOS, getSOSDetails } = require('../controllers/sosController');
const { protect } = require('../middleware/authMiddleware');
const { sosLimiter } = require('../middleware/rateLimit');

// Apply rate limiting to SOS creation
router.post('/', protect, sosLimiter, createSOS);
router.put('/location', protect, updateLocation);
router.put('/resolve', protect, resolveSOS);
router.get('/active', protect, getActiveSOS);
router.get('/:id', getSOSDetails); 

module.exports = router;
