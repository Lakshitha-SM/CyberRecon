const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config();
const gmailService = require('./services/gmailService');
const EmailScan = require('./models/EmailScan');
const axios = require('axios');

async function diagnose() {
    console.log('--- CyberRecon Diagnostic ---');
    
    // 1. Mongo
    try {
        if (!process.env.MONGO_URI) throw new Error('MONGO_URI missing in .env');
        await mongoose.connect(process.env.MONGO_URI);
        const count = await EmailScan.countDocuments();
        console.log('✅ MongoDB Connected. EmailScan Count:', count);
    } catch (e) {
        console.error('❌ MongoDB Connection Failed:', e.message);
    }

    // 2. Gmail Auth
    try {
        const authUrl = gmailService.getAuthUrl();
        console.log('✅ Gmail Service Configured. Auth URL available.');
        try {
            await gmailService.listMessages();
            console.log('✅ Gmail Authorized. Messages fetchable.');
        } catch (e) {
            console.warn('⚠️ Gmail NOT Authorized:', e.message);
        }
    } catch (e) {
        console.error('❌ Gmail Service NOT Configured:', e.message);
    }

    // 3. AI Backend
    const PYTHON_AI_URL = process.env.PYTHON_AI_URL || 'http://localhost:5001';
    try {
        const res = await axios.post(`${PYTHON_AI_URL}/phishing-score`, { url: 'http://test.com' });
        console.log('✅ AI Backend Online at', PYTHON_AI_URL);
    } catch (e) {
        console.error('❌ AI Backend Offline at', PYTHON_AI_URL, ':', e.message);
    }

    process.exit();
}

diagnose();
