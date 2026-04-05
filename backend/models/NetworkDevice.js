const mongoose = require('mongoose');

const networkDeviceSchema = mongoose.Schema(
    {
        deviceName: {
            type: String,
            required: true,
        },
        ipAddress: {
            type: String,
            required: true,
        },
        macAddress: {
            type: String,
            required: false,
        },
        status: {
            type: String,
            enum: ['ONLINE', 'OFFLINE', 'SCANNING', 'IDLE'],
            default: 'IDLE',
        },
        firstSeen: {
            type: Date,
            default: Date.now,
        },
        lastSeen: {
            type: Date,
            default: Date.now,
        },
        deviceType: {
            type: String,
            enum: ['Router', 'Laptop', 'Mobile', 'IoT', 'Unknown'],
            default: 'Unknown',
        },
        vendor: {
            type: String,
            default: 'Generic',
        },
        openPorts: [{
            type: Number
        }]
    },
    {
        timestamps: true,
    }
);

const NetworkDevice = mongoose.model('NetworkDevice', networkDeviceSchema);

module.exports = NetworkDevice;
