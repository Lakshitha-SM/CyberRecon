const IotDevice = require('../../models/IotDevice');
const { logHardwareEvent, flagRiskyNetworks } = require('./nodemcuService');

// In-memory cache (valid between heartbeats, lost on restart → DB is source of truth)
let latestNodeMCUData = null;

// ── Heartbeat Handler ─────────────────────────────────────────────────────────
const heartbeat = async (req, res) => {
    try {
        const data = req.body;
        const {
            device,
            ip = 'Unassigned',
            mac = 'Unknown',
            wifi_ssid,   // preferred field name
            ssid,        // compat field
            signal,
            networks = [],
            alerts = 0,
            threat
        } = data;

        const currentSsid = wifi_ssid || ssid || 'Not Connected';
        const networkArray = Array.isArray(networks) ? networks : [];
        const networkCount = networkArray.length;

        logHardwareEvent(`NodeMCU heartbeat from ${ip} | SSID: ${currentSsid} | Networks: ${networkCount}`);

        const analyzedNetworks = flagRiskyNetworks(networkArray);
        const riskyCount = analyzedNetworks.filter(n => n.risky).length;

        const processedData = {
            ...data,
            wifi_ssid: currentSsid,
            networks: analyzedNetworks,
            networkCount,
            status: 'active',
            threat: threat || ((alerts > 0 || riskyCount > 0) ? (riskyCount > 2 ? 'high' : 'low') : 'none'),
            timestamp: new Date().toISOString()
        };

        // Update in-memory cache immediately — so status is instant even before DB write
        latestNodeMCUData = processedData;

        // Persist to DB (upsert)
        const dbRecord = await IotDevice.findOneAndUpdate(
            { deviceId: 'NODEMCU_PRIMARY' },
            {
                device: device || 'NodeMCU ESP8266',
                ip, mac,
                rssi: signal,
                ssid: currentSsid,
                wifiNetworks: analyzedNetworks.map(n => ({
                    ssid: n.ssid,
                    rssi: n.rssi,
                    encrypted: !n.ssid.toLowerCase().includes('free'),
                    risky: n.risky || false,
                    bssid: n.bssid || ''
                })),
                lastSeen: new Date(),
                online: true,
                $push: {
                    logs: {
                        $each: [
                            {
                                message: `[NodeMCU] Heartbeat from ${ip} — SSID: ${currentSsid}`,
                                level: 'info',
                                timestamp: new Date()
                            },
                            {
                                message: `[NodeMCU] Scanned ${networkCount} networks; Detected ${riskyCount} risky signals`,
                                level: riskyCount > 0 ? 'alert' : 'success',
                                timestamp: new Date()
                            }
                        ],
                        $slice: -100
                    }
                }
            },
            { upsert: true, new: true }
        );

        // Attach logs to in-memory cache so getStatus can serve them
        latestNodeMCUData.logs = dbRecord.logs || [];

        res.json({ success: true, message: 'Heartbeat received' });
    } catch (err) {
        console.error('NodeMCU Heartbeat Error:', err);
        res.status(500).json({ success: false, error: err.message });
    }
};

// ── GET Status ────────────────────────────────────────────────────────────────
const getStatus = async (req, res) => {
    try {
        // Always query DB as source of truth (handles server restarts)
        const dbDevice = await IotDevice.findOne({ deviceId: 'NODEMCU_PRIMARY' });

        if (!dbDevice) {
            // No record at all → truly never connected
            return res.json({
                status: 'offline',
                message: 'Waiting for hardware heartbeat',
                device: 'NodeMCU ESP8266',
                logs: []
            });
        }

        const ageSecs = (Date.now() - new Date(dbDevice.lastSeen).getTime()) / 1000;

        // Online if heartbeat received within 90 seconds
        // (Covers NodeMCU default reporting intervals of 30-60s + network latency)
        const OFFLINE_THRESHOLD = 90;
        const isActive = ageSecs < OFFLINE_THRESHOLD;

        const responseData = {
            device: dbDevice.device || 'NodeMCU ESP8266',
            ip: dbDevice.ip,
            mac: dbDevice.mac,
            signal: dbDevice.rssi,
            wifi_ssid: dbDevice.ssid,
            ssid: dbDevice.ssid,
            networks: dbDevice.wifiNetworks || [],
            networkCount: dbDevice.wifiNetworks?.length || 0,
            status: isActive ? 'active' : 'offline',
            threat: dbDevice.wifiNetworks?.some(n => n.risky) ? 'high' : 'none',
            timestamp: dbDevice.lastSeen,
            lastSeen: dbDevice.lastSeen,
            ageSecs: Math.round(ageSecs),
            logs: (dbDevice.logs || []).slice(-100).reverse(),
            online: isActive,
            message: isActive
                ? `Last heartbeat ${Math.round(ageSecs)}s ago`
                : `Device offline — last seen ${Math.round(ageSecs)}s ago`
        };

        // Merge in-memory data if it's fresher than DB (e.g. no DB write yet)
        if (latestNodeMCUData && latestNodeMCUData.timestamp) {
            const memAgeSecs = (Date.now() - new Date(latestNodeMCUData.timestamp).getTime()) / 1000;
            if (memAgeSecs < ageSecs) {
                responseData.status = 'active';
                responseData.online = true;
                responseData.networks = latestNodeMCUData.networks || responseData.networks;
                responseData.networkCount = latestNodeMCUData.networkCount || responseData.networkCount;
                responseData.threat = latestNodeMCUData.threat || responseData.threat;
                responseData.signal = latestNodeMCUData.signal ?? responseData.signal;
            }
        }

        res.json(responseData);
    } catch (err) {
        console.error('getStatus error:', err);
        res.status(500).json({ success: false, error: err.message });
    }
};

// ── Generic Data Endpoint (compat alias) ──────────────────────────────────────
const updateIotDataCompat = async (req, res) => heartbeat(req, res);

module.exports = { heartbeat, getStatus, updateIotDataCompat };
