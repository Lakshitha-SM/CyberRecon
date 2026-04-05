const User = require('../models/User');

const getSettings = async (req, res) => {
    try {
        const user = await User.findById(req.user._id).select('settings email name role');
        if (!user) return res.status(404).json({ message: 'User not found' });

        // Ensure default settings exist if old user
        if (!user.settings) {
            user.settings = {
                alerts: { email: false, browser: true, sms: false },
                scanConfig: { maxPorts: 1000, scanMode: 'Quick', riskThreshold: 7 },
                twoFactorEnabled: false
            };
            await user.save();
        }

        res.json(user.settings);
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

const updateSettings = async (req, res) => {
    try {
        const { alerts, scanConfig, twoFactorEnabled, password } = req.body;
        const user = await User.findById(req.user._id);

        if (!user) return res.status(404).json({ message: 'User not found' });

        if (alerts) user.settings.alerts = { ...user.settings.alerts, ...alerts };
        if (scanConfig) user.settings.scanConfig = { ...user.settings.scanConfig, ...scanConfig };
        if (twoFactorEnabled !== undefined) user.settings.twoFactorEnabled = twoFactorEnabled;

        if (password) {
            user.password = password; // pre-save hook handles hashing
        }

        await user.save();

        res.json({ message: 'Settings updated successfully', settings: user.settings });
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

module.exports = {
    getSettings,
    updateSettings
};
