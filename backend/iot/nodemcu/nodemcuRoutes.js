const express = require('express');
const router = express.Router();
const { heartbeat, getStatus, updateIotDataCompat } = require('./nodemcuController');

const { protect } = require('../../middleware/authMiddleware');
const { authorizeRole } = require('../../middleware/authorizeRole');

// NodeMCU specific endpoints
router.post('/heartbeat', heartbeat);
router.get('/status', protect, authorizeRole(['admin', 'analyst', 'viewer']), getStatus);

// Generic IoT endpoint as requested in requirements
router.post('/data', updateIotDataCompat);

module.exports = router;
