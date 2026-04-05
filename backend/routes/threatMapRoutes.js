const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const { getEvents, streamEvents, getStats } = require('../controllers/threatMapController');

// Batch events (for initial load)
router.get('/events', protect, getEvents);

// Real-time SSE stream
router.get('/stream', protect, streamEvents);

// Aggregated statistics
router.get('/stats', protect, getStats);

module.exports = router;
