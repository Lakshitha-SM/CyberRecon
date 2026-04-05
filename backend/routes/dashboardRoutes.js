const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const { getDashboardStats, getSystemHealth } = require('../controllers/dashboardController');

router.get('/stats', protect, getDashboardStats);
router.get('/health', protect, getSystemHealth);

module.exports = router;
