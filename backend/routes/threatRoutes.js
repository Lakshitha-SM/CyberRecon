const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const { authorizeRole } = require('../middleware/authorizeRole');
const { getThreatData } = require('../controllers/threatController');

router.get('/:domain', protect, authorizeRole(['admin', 'analyst']), getThreatData);

module.exports = router;
