const express = require('express');
const { getDevices, addDevice, scanDevices } = require('../controllers/deviceController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRole } = require('../middleware/authorizeRole');
const router = express.Router();

router.get('/', protect, authorizeRole(['admin', 'analyst']), getDevices);
router.post('/scan', protect, authorizeRole(['admin', 'analyst']), scanDevices);
router.post('/', protect, authorizeRole(['admin', 'analyst']), addDevice);

module.exports = router;
