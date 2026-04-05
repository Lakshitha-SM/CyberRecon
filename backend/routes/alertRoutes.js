const express = require('express');
const { getAlerts, createAlert, markAlertsRead } = require('../controllers/alertController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRole } = require('../middleware/authorizeRole');

const router = express.Router();

router.get('/', protect, authorizeRole(['admin', 'analyst', 'viewer']), getAlerts);
router.post('/', protect, authorizeRole(['admin', 'analyst']), createAlert);
router.put('/read', protect, authorizeRole(['admin', 'analyst']), markAlertsRead);

module.exports = router;
