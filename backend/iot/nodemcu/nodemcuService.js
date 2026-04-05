const fs = require('fs');
const path = require('path');

const logPath = path.join(__dirname, '../../logs/iot-events.log');

const logHardwareEvent = (message) => {
    const timestamp = new Date().toISOString();
    const logEntry = `[${timestamp}] ${message}\n`;

    // Ensure logs directory exists
    const logDir = path.dirname(logPath);
    if (!fs.existsSync(logDir)) {
        fs.mkdirSync(logDir, { recursive: true });
    }

    fs.appendFileSync(logPath, logEntry);
    console.log(`[IoT-LOG] ${message}`);
};

const processHeartbeat = (data) => {
    const { alerts, networks = [] } = data;
    const networkCount = Array.isArray(networks) ? networks.length : 0;

    // Add logic to determine threat level
    let threatLevel = 'none';
    if (alerts > 0 || networkCount > 20) {
        threatLevel = 'low';
    }
    if (alerts > 5) {
        threatLevel = 'high';
    }

    return {
        ...data,
        status: 'active',
        threat: threatLevel,
        timestamp: new Date().toISOString()
    };
};

const flagRiskyNetworks = (networks = []) => {
    if (!Array.isArray(networks)) return [];
    return networks.map(n => {
        let risky = false;
        let riskReason = '';

        const ssidLower = (n.ssid || '').toLowerCase();
        if (ssidLower.includes('free') || ssidLower.includes('public') || ssidLower.includes('open')) {
            risky = true;
            riskReason = 'Open SSID';
        }

        if (n.rssi < -80) {
            risky = true;
            riskReason = riskReason ? `${riskReason} + Weak Signal` : 'Weak Signal';
        }

        return { ...n, risky, riskReason };
    });
};

module.exports = { logHardwareEvent, processHeartbeat, flagRiskyNetworks };
