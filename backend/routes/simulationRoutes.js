const express = require('express');
const router = express.Router();
const { startSimulation } = require('../controllers/simulationController');
const { protect } = require('../middleware/authMiddleware');

router.post('/start', protect, startSimulation);

module.exports = router;
