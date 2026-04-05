const mongoose = require('mongoose');

const scanResultSchema = mongoose.Schema(
    {
        target: {
            type: String,
            required: true,
        },
        scanType: {
            type: String,
            required: true,
        }, // 'OSINT', 'PortScan', 'NetworkMap'
        riskScore: {
            type: Number,
            default: 0,
        },
        status: {
            type: String,
            enum: ['Pending', 'In Progress', 'Completed', 'Failed', 'Processing'],
            default: 'Pending',
        },
        progress: {
            type: Number,
            default: 0,
        },
        currentStage: {
            type: String,
            default: 'Initializing',
        },
        timeline: [{
            time: String,
            message: String
        }],
        alerts: [{
            type: { type: String }, // Using type: { type: String } because 'type' is a reserved mongoose schema key
            severity: String,
            message: String,
            port: Number,
            target: String,
            timestamp: String
        }],
        results: {
            subdomains: [String],
            openPorts: [Object],
            whoisData: Object,
            dnsRecords: Object,
            vulnerabilities: [Object],
            technologies: [Object],
        },
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: false, // Optional for now
        },
    },
    {
        timestamps: true,
    }
);

const ScanResult = mongoose.model('ScanResult', scanResultSchema);

module.exports = ScanResult;
