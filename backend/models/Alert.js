const mongoose = require('mongoose');

const alertSchema = mongoose.Schema(
    {
        type: {
            type: String,
            required: true,
            default: 'Security Alert'
        },
        severity: {
            type: String,
            required: true,
            enum: ['Low', 'Medium', 'High', 'Critical']
        },
        message: {
            type: String,
            required: true
        },
        target: {
            type: String,
            required: true
        },
        read: {
            type: Boolean,
            default: false
        },
        timestamp: {
            type: Date,
            default: Date.now
        }
    },
    {
        timestamps: true,
    }
);

const Alert = mongoose.model('Alert', alertSchema);

module.exports = Alert;
