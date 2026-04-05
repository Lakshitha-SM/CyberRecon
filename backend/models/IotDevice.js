const mongoose = require('mongoose');

const wifiNetworkSchema = new mongoose.Schema({
    ssid: { type: String, default: 'Unknown' },
    rssi: { type: Number, default: 0 },
    bssid: { type: String, default: '' },
    channel: { type: Number, default: 0 },
    encrypted: { type: Boolean, default: true },
}, { _id: false });

const connectedDeviceSchema = new mongoose.Schema({
    ip: { type: String, default: '' },
    mac: { type: String, default: '' },
    vendor: { type: String, default: 'Unknown' },
    suspicious: { type: Boolean, default: false },
}, { _id: false });

const logEntrySchema = new mongoose.Schema({
    message: { type: String, required: true },
    level: { type: String, enum: ['info', 'warn', 'alert', 'success'], default: 'info' },
    timestamp: { type: Date, default: Date.now },
}, { _id: false });

const IotDeviceSchema = new mongoose.Schema({
    deviceId: { type: String, default: 'ESP32_PRIMARY' },
    device: { type: String, default: 'ESP32' },
    ip: { type: String, default: 'Unknown' },
    mac: { type: String, default: 'Unknown' },
    rssi: { type: Number, default: 0 },
    ssid: { type: String, default: '' },
    firmwareVersion: { type: String, default: '1.0.0' },
    wifiNetworks: [wifiNetworkSchema],
    connectedDevices: [connectedDeviceSchema],
    suspiciousFlags: [{ type: String }],
    logs: { type: [logEntrySchema], default: [] },
    lastSeen: { type: Date, default: Date.now },
    online: { type: Boolean, default: true },
}, { timestamps: true });

module.exports = mongoose.model('IotDevice', IotDeviceSchema);
