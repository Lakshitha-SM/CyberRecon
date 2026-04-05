const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
        },
        email: {
            type: String,
            required: true,
            unique: true,
        },
        password: {
            type: String,
            required: true,
        },
        role: {
            type: String,
            enum: ['admin', 'analyst', 'viewer'],
            default: 'viewer',
        },
        settings: {
            alerts: {
                email: { type: Boolean, default: false },
                browser: { type: Boolean, default: true },
                sms: { type: Boolean, default: false }
            },
            scanConfig: {
                maxPorts: { type: Number, default: 1000 },
                scanMode: { type: String, enum: ['Quick', 'Full'], default: 'Quick' },
                riskThreshold: { type: Number, default: 7 }
            },
            twoFactorEnabled: {
                type: Boolean,
                default: false
            }
        }
    },
    {
        timestamps: true,
    }
);

userSchema.methods.matchPassword = async function (enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
};

userSchema.pre('save', async function () {
    if (!this.isModified('password')) {
        return;
    }

    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
});

const User = mongoose.model('User', userSchema);

module.exports = User;
