const Alert = require('../models/Alert');

const getAlerts = async (req, res) => {
    try {
        const alerts = await Alert.find().sort({ timestamp: -1 }).limit(100);
        res.json(alerts);
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

const createAlert = async (req, res) => {
    try {
        const { type, severity, message, target, port } = req.body;
        const alert = await Alert.create({
            type,
            severity,
            message,
            target,
            port
        });
        res.status(201).json(alert);
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

const markAlertsRead = async (req, res) => {
    try {
        await Alert.updateMany({ read: false }, { read: true });
        res.json({ message: 'Alerts marked as read' });
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

module.exports = {
    getAlerts,
    createAlert,
    markAlertsRead
};
