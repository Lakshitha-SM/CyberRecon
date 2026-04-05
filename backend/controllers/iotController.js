const IotDevice = require('../models/IotDevice');

// Trusted MAC prefix list (first 3 octets of your known devices)
const TRUSTED_PREFIXES = ['A4:5E:60', 'B2:21:14', '24:6F:28', 'DC:A6:32'];

const isMacSuspicious = (mac) => {
    if (!mac) return false;
    const prefix = mac.split(':').slice(0, 3).join(':').toUpperCase();
    return !TRUSTED_PREFIXES.some(p => prefix.startsWith(p.toUpperCase()));
};

const detectRogueAP = (networks = []) => {
    const flags = [];
    const knownSSIDs = ['HomeWiFi', 'OfficeNet', 'CyberRecon_Lab'];
    networks.forEach(n => {
        if (!n.ssid || n.ssid.trim() === '') {
            flags.push(`Hidden SSID detected (BSSID: ${n.bssid || 'unknown'})`);
        }
        if (n.ssid && knownSSIDs.includes(n.ssid) && n.rssi > -40) {
            flags.push(`Possible signal spoofing on SSID: ${n.ssid} (RSSI: ${n.rssi})`);
        }
        if (n.ssid && (n.ssid.toLowerCase().includes('free') || n.ssid.toLowerCase().includes('test'))) {
            flags.push(`Suspicious open SSID: ${n.ssid}`);
        }
    });
    return flags;
};

// ── POST /api/iot/update ─────────────────────────────────────────────────────
const updateIotData = async (req, res) => {
    try {
        const { device, ip, mac, rssi, ssid, wifiNetworks = [], connectedDevices = [], firmwareVersion } = req.body;

        // Analyze suspicious devices
        const analyzedDevices = connectedDevices.map(d => ({
            ...d,
            suspicious: isMacSuspicious(d.mac),
        }));

        // Detect rogue APs + unknown MACs
        const suspiciousFlags = detectRogueAP(wifiNetworks);
        analyzedDevices.filter(d => d.suspicious).forEach(d => {
            suspiciousFlags.push(`Unknown MAC detected: ${d.mac} (${d.ip})`);
        });

        // Build log entries
        const newLogs = [
            { message: `[${device || 'ESP32'}] Heartbeat received from ${ip}`, level: 'info', timestamp: new Date() },
            { message: `[${device || 'ESP32'}] ${wifiNetworks.length} WiFi networks visible`, level: 'info', timestamp: new Date() },
        ];
        if (suspiciousFlags.length > 0) {
            suspiciousFlags.forEach(f => newLogs.push({ message: `[ALERT] ${f}`, level: 'alert', timestamp: new Date() }));
        }
        connectedDevices.forEach(d => {
            if (isMacSuspicious(d.mac)) {
                newLogs.push({ message: `[ESP32] Unknown MAC: ${d.mac} at ${d.ip}`, level: 'warn', timestamp: new Date() });
            }
        });

        // Upsert the single ESP32 record (one primary device)
        const deviceRecord = await IotDevice.findOneAndUpdate(
            { deviceId: 'ESP32_PRIMARY' },
            {
                device: device || 'ESP32',
                ip, mac, rssi,
                ssid: ssid || '',
                firmwareVersion: firmwareVersion || '1.0.0',
                wifiNetworks,
                connectedDevices: analyzedDevices,
                suspiciousFlags,
                lastSeen: new Date(),
                online: true,
                $push: { logs: { $each: newLogs, $slice: -100 } }  // keep last 100 logs
            },
            { upsert: true, new: true }
        );

        res.json({ success: true, deviceId: deviceRecord._id, alerts: suspiciousFlags.length });
    } catch (err) {
        console.error('IoT Update Error:', err);
        res.status(500).json({ message: 'Failed to process IoT data', error: err.message });
    }
};

// ── GET /api/iot/status ──────────────────────────────────────────────────────
const getIotStatus = async (req, res) => {
    try {
        let device = await IotDevice.findOne({ deviceId: 'NODEMCU_PRIMARY' });
        if (!device) device = await IotDevice.findOne({ deviceId: 'ESP32_PRIMARY' });

        if (!device) return res.json({ online: false, message: 'Waiting for hardware connection...' });

        // Mark offline if no heartbeat in last 90 seconds
        // NodeMCU may report every 30-60s — 90s gives headroom for latency
        const ageSecs = (Date.now() - new Date(device.lastSeen).getTime()) / 1000;
        const online = ageSecs < 90;

        res.json({
            online,
            ip: device.ip,
            mac: device.mac,
            rssi: device.rssi,
            ssid: device.ssid,
            device: device.device,
            firmwareVersion: device.firmwareVersion,
            lastSeen: device.lastSeen,
            ageSecs: Math.round(ageSecs),
            alertCount: device.suspiciousFlags.length,
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// ── GET /api/iot/devices ─────────────────────────────────────────────────────
const getIotDevices = async (req, res) => {
    try {
        const device = await IotDevice.findOne({ deviceId: 'ESP32_PRIMARY' });
        res.json(device?.connectedDevices || []);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// ── GET /api/iot/networks ────────────────────────────────────────────────────
const getIotNetworks = async (req, res) => {
    try {
        const device = await IotDevice.findOne({ deviceId: 'ESP32_PRIMARY' });
        res.json(device?.wifiNetworks || []);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// ── GET /api/iot/logs ────────────────────────────────────────────────────────
const getIotLogs = async (req, res) => {
    try {
        const device = await IotDevice.findOne({ deviceId: 'ESP32_PRIMARY' });
        const logs = (device?.logs || []).slice().reverse().slice(0, 50);
        res.json(logs);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

module.exports = { updateIotData, getIotStatus, getIotDevices, getIotNetworks, getIotLogs };
