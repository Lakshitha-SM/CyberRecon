const express = require('express');
const router = express.Router();
const axios = require('axios');
const { protect } = require('../middleware/authMiddleware');
const calendarService = require('../services/calendarService');
const multer = require('multer');
const FormData = require('form-data');
const upload = multer({ storage: multer.memoryStorage() });

// Proxy to Python AI Backend
const PYTHON_AI_URL = process.env.PYTHON_AI_URL || 'http://localhost:5001';

router.post('/analyze', protect, upload.single('file'), async (req, res) => {
    try {
        const formData = new FormData();
        // Check if text is in req.body (JSON) or req.body when multipart (multer)
        const textToAnalyze = req.body.text || '';
        formData.append('text', textToAnalyze);
        
        if (req.file) {
            formData.append('file', req.file.buffer, {
                filename: req.file.originalname,
                contentType: req.file.mimetype
            });
        }

        const response = await axios.post(`${PYTHON_AI_URL}/analyze-incident`, formData, {
            headers: { ...formData.getHeaders() }
        });
        res.json(response.data);
    } catch (error) {
        if (error.code === 'ECONNREFUSED') {
            console.error('AI Analysis Error: Python backend is not running at', PYTHON_AI_URL);
            return res.status(503).json({ message: 'AI Analysis Service temporarily unavailable' });
        }
        console.error('AI Analysis Error:', error.response?.data || error.message);
        res.status(500).json({ message: 'AI Analysis Failed' });
    }
});

router.post('/analyze-chat', protect, async (req, res) => {
    try {
        const response = await axios.post(`${PYTHON_AI_URL}/analyze-chat`, req.body);
        res.json(response.data);
    } catch (error) {
        console.error('Chat Analysis Error:', error.message);
        res.status(500).json({ message: 'Chat Analysis Failed' });
    }
});

router.post('/reminders/create', protect, async (req, res) => {
    const { datetime, incidentType } = req.body;
    
    try {
        const result = await calendarService.createReminder(datetime, incidentType);
        res.status(200).json({ 
            message: 'Reminder successfully scheduled.',
            ...result
        });
    } catch (error) {
        res.status(500).json({ message: 'Failed to schedule calendar reminder' });
    }
});

module.exports = router;
