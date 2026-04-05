const express = require('express');
const {
    startScan,
    getRecentScans,
    getScanStatus,
    getWhois,
    getDNS,
    getSubdomainsList,
    getPorts,
    getTechnologies,
    handlePortScan
} = require('../controllers/scanController');
const { generateReport } = require('../controllers/reportController');
const { startScanLimiter } = require('../middleware/rateLimiters');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRole } = require('../middleware/authorizeRole');
const router = express.Router();

// Full Missions
router.post('/', protect, authorizeRole(['admin', 'analyst']), startScanLimiter, startScan);
router.get('/recent', protect, authorizeRole(['admin', 'analyst', 'viewer']), getRecentScans);
router.get('/:id/status', protect, authorizeRole(['admin', 'analyst', 'viewer']), getScanStatus);
router.get('/:id/report/:format', protect, authorizeRole(['admin', 'analyst']), generateReport);

// Standalone Recon APIs
router.post('/portscan', protect, authorizeRole(['admin', 'analyst']), handlePortScan);
router.get('/whois/:target', protect, authorizeRole(['admin', 'analyst']), getWhois);
router.get('/dns/:target', protect, authorizeRole(['admin', 'analyst']), getDNS);
router.get('/subdomains/:target', protect, authorizeRole(['admin', 'analyst']), getSubdomainsList);
router.get('/ports/:target', protect, authorizeRole(['admin', 'analyst']), getPorts);
router.get('/technologies/:target', protect, authorizeRole(['admin', 'analyst']), getTechnologies);

module.exports = router;
