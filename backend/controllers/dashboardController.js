const ScanResult = require('../models/ScanResult');

const getDashboardStats = async (req, res) => {
    try {
        const totalScans = await ScanResult.countDocuments();
        const completedScans = await ScanResult.countDocuments({ status: 'Completed' });
        
        // Aggregate risk levels
        const highRisk = await ScanResult.countDocuments({ riskScore: { $gte: 7 } });
        const mediumRisk = await ScanResult.countDocuments({ riskScore: { $gte: 4, $lt: 7 } });
        const lowRisk = await ScanResult.countDocuments({ riskScore: { $lt: 4 } });

        // Total threats identified (sum of alerts)
        const allScans = await ScanResult.find({}, 'alerts');
        const totalThreats = allScans.reduce((sum, scan) => sum + (scan.alerts?.length || 0), 0);

        // Real Phishing Stats from database
        const EmailScan = require('../models/EmailScan');
        const emailsScanned = await EmailScan.countDocuments();
        const suspiciousEmails = await EmailScan.countDocuments({ verdict: 'Suspicious' });
        const phishingEmails = await EmailScan.countDocuments({ verdict: 'Phishing' });
        const phishingUrls = await EmailScan.aggregate([
            { $project: { urlCount: { $size: "$urls" } } },
            { $group: { _id: null, total: { $sum: "$urlCount" } } }
        ]);

        const phishingStats = {
            emailsScanned,
            suspiciousEmails,
            phishingEmails,
            phishingUrls: phishingUrls[0]?.total || 0,
            threatSeverity: phishingEmails > 5 ? 'Critical' : phishingEmails > 0 ? 'High' : suspiciousEmails > 0 ? 'Medium' : 'Low'
        };

        res.json({
            totalScans,
            completedScans,
            riskBreakdown: {
                high: highRisk,
                medium: mediumRisk,
                low: lowRisk
            },
            totalThreats,
            phishingStats
        });
    } catch (error) {
        console.error('Dashboard Stats Error:', error);
        res.status(500).json({ message: 'Failed to fetch dashboard metrics' });
    }
};

const getSystemHealth = async (req, res) => {
    try {
        const mongoose = require('mongoose');
        const dbState = mongoose.connection.readyState;
        const dbStatus = dbState === 1 ? 'connected' : dbState === 2 ? 'connecting' : 'disconnected';
        const mem = process.memoryUsage();
        res.json({
            status: dbState === 1 ? 'healthy' : 'degraded',
            database: { status: dbStatus, name: 'cyberrecon' },
            server: {
                uptime: Math.round(process.uptime()),
                memory: {
                    used: Math.round(mem.rss / 1024 / 1024),
                    heap: Math.round(mem.heapUsed / 1024 / 1024),
                    total: Math.round(mem.heapTotal / 1024 / 1024),
                },
                nodeVersion: process.version,
            },
            timestamp: new Date().toISOString(),
        });
    } catch (error) {
        console.error('System health error:', error);
        res.status(500).json({ status: 'error', message: error.message });
    }
};

module.exports = { getDashboardStats, getSystemHealth };
