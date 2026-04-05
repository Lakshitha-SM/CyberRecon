const express = require('express');
const router = express.Router();
const axios = require('axios');
const { protect } = require('../middleware/authMiddleware');
const gmailService = require('../services/gmailService');

const PYTHON_AI_URL = process.env.PYTHON_AI_URL || 'http://localhost:5001';

router.post('/check-url', protect, async (req, res) => {
    try {
        const response = await axios.post(`${PYTHON_AI_URL}/phishing-score`, req.body);
        res.json(response.data);
    } catch (error) {
        console.error('Phishing API Error:', error.message);
        res.status(500).json({ message: 'Phishing Detection Service Unavailable' });
    }
});

router.post('/check-email', protect, async (req, res) => {
    const { emailText } = req.body;
    // Extract first URL for analysis
    const urlRegex = /(https?:\/\/[^\s]+)/g;
    const urls = emailText.match(urlRegex);
    
    try {
        const urlToAnalysis = urls ? urls[0] : 'none';
        const response = await axios.post(`${PYTHON_AI_URL}/phishing-score`, { url: urlToAnalysis });
        
        // Add email specific urgency check
        const urgencyKeywords = ['urgent', 'immediately', 'action required', 'suspended', 'unauthorized'];
        const hasUrgency = urgencyKeywords.some(k => emailText.toLowerCase().includes(k));
        
        res.json({
            ...response.data,
            urgencyDetected: hasUrgency,
            emailThreatLevel: hasUrgency && response.data.probability > 0.5 ? 'Critical' : response.data.riskLevel,
            sender: req.body.sender || 'Unknown'
        });
    } catch (error) {
        res.status(500).json({ message: 'Email analysis failed' });
    }
});

// Gmail Integration Routes
router.get('/gmail/auth', (req, res) => {
    try {
        const url = gmailService.getAuthUrl();
        res.redirect(url);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

router.get('/gmail/auth-url', protect, (req, res) => {
    try {
        const url = gmailService.getAuthUrl();
        res.json({ url });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

router.get('/gmail/callback', async (req, res) => {
    const { code } = req.query;
    try {
        await gmailService.setToken(code);
        // Redirect back to the frontend Phishing Scanner page
        res.redirect('http://localhost:5173/phishing-scanner');
    } catch (error) {
        res.status(500).send('Authentication failed');
    }
});

const EmailScan = require('../models/EmailScan');
const autoScanService = require('../services/autoScanService');

router.get('/gmail/sync', protect, async (req, res) => {
    try {
        // Enforce authorization check - this will throw if not authorized
        await gmailService.listMessages();
        
        // Trigger a fresh scan in background
        autoScanService.runScan();
        
        // Return latest 25 from DB
        const scans = await EmailScan.find().sort({ scannedAt: -1 }).limit(25);
        res.json(scans);
    } catch (error) {
        console.error('Sync check error:', error.message);
        if (error.message === 'Gmail not authorized' || error.message.includes('not configured')) {
            return res.status(500).json({ message: 'Gmail not authorized' });
        }
        res.status(500).json({ message: 'Gmail Sync Failed' });
    }
});

router.get('/gmail/history', protect, async (req, res) => {
    try {
        const scans = await EmailScan.find().sort({ scannedAt: -1 });
        res.json(scans);
    } catch (error) {
        res.status(500).json({ message: 'Failed to fetch scan history' });
    }
});

router.post('/gmail/clear-history', protect, async (req, res) => {
    try {
        await EmailScan.deleteMany({});
        res.json({ message: 'Scan history cleared' });
    } catch (error) {
        res.status(500).json({ message: 'Failed to clear history' });
    }
});

router.delete('/gmail/delete/:id', protect, async (req, res) => {
    try {
        // Try deleting from Gmail first
        await gmailService.deleteMessage(req.params.id);
        
        // Then remove from our DB
        await EmailScan.deleteOne({ gmailId: req.params.id });
        
        res.json({ message: 'Email deleted successfully' });
    } catch (error) {
        // Even if Gmail delete fails, try removing from DB if it was a mock/sync issue
        await EmailScan.deleteOne({ gmailId: req.params.id });
        res.json({ message: 'Email removed from scanner' });
    }
});

module.exports = router;
