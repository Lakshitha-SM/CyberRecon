const express = require('express');
const { getSettings, updateSettings } = require('../controllers/settingsController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRole } = require('../middleware/authorizeRole');

const router = express.Router();

router.route('/')
    .get(protect, authorizeRole(['admin']), getSettings)
    .put(protect, authorizeRole(['admin']), updateSettings);

module.exports = router;
