const gmailService = require('./gmailService');
const EmailScan = require('../models/EmailScan');
const axios = require('axios');
const PYTHON_AI_URL = process.env.PYTHON_AI_URL || 'http://localhost:5001';

class AutoScanService {
    constructor() {
        this.interval = null;
        this.isScanning = false;
        this._unauthorizedLogged = false; // Prevent repeated "not authorized" messages
    }

    start(intervalMs = 60000) { // Default every 1 minute
        if (this.interval) return;
        console.log('Auto-Scan Service Started (will activate once Gmail is connected)...');
        this.interval = setInterval(() => this.runScan(), intervalMs);
    }

    stop() {
        if (this.interval) {
            clearInterval(this.interval);
            this.interval = null;
            console.log('Auto-Scan Service Stopped.');
        }
    }

    async runScan() {
        if (this.isScanning) return;

        // ── Guard: skip silently when Gmail hasn't been authorized yet ──────
        if (!gmailService.isAuthorized()) {
            // Only log this once to avoid flooding the console
            if (!this._unauthorizedLogged) {
                console.log('Auto-Scan: Gmail not connected — connect via the Phishing Scanner to activate automatic scanning.');
                this._unauthorizedLogged = true;
            }
            return;
        }

        // Gmail just became authorized — reset the flag so reconnect is logged
        this._unauthorizedLogged = false;
        this.isScanning = true;

        try {
            console.log('Running background Gmail scan...');
            const emails = await gmailService.listMessages();

            for (const email of emails) {
                // Skip already-scanned emails
                const exists = await EmailScan.findOne({ gmailId: email.id });
                if (exists) continue;

                // Extract URLs from snippet
                const urlRegex = /(https?:\/\/[^\s]+)/g;
                const urls = email.snippet.match(urlRegex) || [];
                const urlToAnalysis = urls.length > 0 ? urls[0] : 'none';

                // Call Python AI service
                let aiProbability = 0;
                let aiExplanation = 'Analyzed via advanced link detection.';
                try {
                    const aiResponse = await axios.post(
                        `${PYTHON_AI_URL}/phishing-score`,
                        { url: urlToAnalysis },
                        { timeout: 10000 }
                    );
                    aiProbability = aiResponse.data.probability ?? 0;
                    aiExplanation = aiResponse.data.explanation || aiExplanation;
                } catch (aiErr) {
                    console.warn('Auto-Scan: AI service unavailable, defaulting risk score to 0.');
                }

                const urgencyKeywords = ['urgent', 'immediately', 'action required', 'suspended', 'unauthorized'];
                const hasUrgency = urgencyKeywords.some(k => email.snippet.toLowerCase().includes(k));

                const verdict = (hasUrgency && aiProbability > 0.5) || aiProbability > 0.8
                    ? 'Phishing'
                    : aiProbability > 0.4
                    ? 'Suspicious'
                    : 'Safe';

                const newScan = new EmailScan({
                    sender: email.sender,
                    subject: email.subject,
                    snippet: email.snippet,
                    riskScore: Math.round(aiProbability * 100),
                    verdict,
                    urls,
                    aiReasoning: aiExplanation,
                    gmailId: email.id
                });

                await newScan.save();
                console.log(`Auto-Scan: ${email.subject} → ${verdict}`);

                // Create alert for phishing emails
                if (verdict === 'Phishing') {
                    const Alert = require('../models/Alert');
                    await Alert.create({
                        type: 'Phishing Alert',
                        severity: 'High',
                        message: `Suspicious email detected: ${email.subject}`,
                        target: email.sender,
                    });
                }
            }

            console.log(`Auto-Scan complete — ${emails.length} email(s) processed.`);
        } catch (error) {
            // Log errors but don't crash the interval
            console.error('Auto-scan error:', error.message);
        } finally {
            this.isScanning = false;
        }
    }
}

module.exports = new AutoScanService();
