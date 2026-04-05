const NetworkDevice = require('../models/NetworkDevice');
const discoveryService = require('../services/discoveryService');

const getDevices = async (req, res) => {
    try {
        // Try to get cached discovery results first for speed
        const cached = discoveryService.getCachedResults();
        if (cached) {
            return res.json(cached);
        }

        // Fallback to database
        const devices = await NetworkDevice.find({}).sort({ lastSeen: -1 });

        // Map DB fields to the expected UI format if needed
        const formatted = devices.map(d => ({
            ip: d.ipAddress,
            hostname: d.deviceName,
            mac: d.macAddress,
            vendor: d.vendor,
            status: d.status.toLowerCase(),
            openPorts: d.openPorts || []
        }));

        res.json(formatted);
    } catch (error) {
        console.error('Fetch Devices Error:', error);
        res.status(500).json({ message: 'Error fetching devices' });
    }
};

const scanDevices = async (req, res) => {
    try {
        console.log('[Mission Control] Commencing Network Reconnaissance...');
        const foundDevices = await discoveryService.discoverDevices();

        // Persist to Database
        for (const dev of foundDevices) {
            await NetworkDevice.findOneAndUpdate(
                { macAddress: dev.mac },
                {
                    deviceName: dev.hostname,
                    ipAddress: dev.ip,
                    macAddress: dev.mac,
                    status: 'ONLINE',
                    vendor: dev.vendor,
                    openPorts: dev.openPorts,
                    lastSeen: new Date()
                },
                { upsert: true, new: true }
            );
        }

        res.json(foundDevices);
    } catch (error) {
        console.error('Scan Error:', error);
        res.status(500).json({ message: 'Network scan failed. Please check backend connection.' });
    }
};

const addDevice = async (req, res) => {
    try {
        const { deviceName, ipAddress, macAddress, status, deviceType } = req.body;
        // ... (existing add logic if still needed)

        // Upsert logic: Update if MAC exists, otherwise create
        const filter = macAddress ? { macAddress } : { ipAddress };
        const update = {
            deviceName,
            ipAddress,
            macAddress,
            status,
            deviceType,
            lastSeen: Date.now()
        };

        const device = await NetworkDevice.findOneAndUpdate(filter, update, {
            new: true,
            upsert: true
        });

        res.status(201).json(device);
    } catch (error) {
        res.status(400).json({ message: 'Error adding/updating device', error: error.message });
    }
};

module.exports = { getDevices, addDevice, scanDevices };
