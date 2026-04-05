const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const { authorizeRole } = require('../middleware/authorizeRole');
const { getOsintData, getStoredOsint } = require('../controllers/osintController');

// Live OSINT fetch (performs real lookups)
router.get('/live/:domain', protect, authorizeRole(['admin', 'analyst']), getOsintData);

// Stored OSINT from last DB scan
router.get('/:domain', protect, authorizeRole(['admin', 'analyst']), getStoredOsint);

module.exports = router;
