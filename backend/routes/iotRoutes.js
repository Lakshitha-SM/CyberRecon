const express = require('express');
const router = express.Router();
const { updateIotData, getIotStatus, getIotDevices, getIotNetworks, getIotLogs } = require('../controllers/iotController');
const nodemcuController = require('../iot/nodemcu/nodemcuController');

const { protect } = require('../middleware/authMiddleware');
const { authorizeRole } = require('../middleware/authorizeRole');

// Legacy routes (prefixed with /iot in server.js usually, but we'll add them here for /api/iot/*)
router.post('/update', updateIotData); // Hardware access
router.get('/status', protect, authorizeRole(['admin', 'analyst', 'viewer']), getIotStatus);
router.get('/iot/status', protect, authorizeRole(['admin', 'analyst', 'viewer']), getIotStatus);
router.get('/devices', protect, authorizeRole(['admin', 'analyst']), getIotDevices);
router.get('/networks', protect, authorizeRole(['admin', 'analyst']), getIotNetworks);
router.get('/logs', protect, authorizeRole(['admin', 'analyst']), getIotLogs);

// New NodeMCU Integration routes (/api/iot-data, /api/iot-status)
router.post('/iot-data', nodemcuController.heartbeat); // Hardware access
router.get('/iot-status', protect, authorizeRole(['admin', 'analyst', 'viewer']), nodemcuController.getStatus);

module.exports = router;
