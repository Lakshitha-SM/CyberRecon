const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const { authorizeRole } = require('../middleware/authorizeRole');
const { generateReport } = require('../controllers/reportController');

// GET /api/report/:id/:format  (format = 'pdf' | 'json')
router.get('/:id/:format', protect, authorizeRole(['admin', 'analyst']), generateReport);

module.exports = router;
