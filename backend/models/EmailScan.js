const mongoose = require('mongoose');

const emailScanSchema = new mongoose.Schema({
    sender: { type: String, required: true },
    subject: { type: String },
    snippet: { type: String },
    riskScore: { type: Number, required: true },
    verdict: { type: String, required: true, enum: ['Safe', 'Suspicious', 'Phishing'] },
    urls: [{ type: String }],
    aiReasoning: { type: String },
    scannedAt: { type: Date, default: Date.now },
    gmailId: { type: String, unique: true }
});

module.exports = mongoose.model('EmailScan', emailScanSchema);
