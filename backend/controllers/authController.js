const User = require('../models/User');
const jwt = require('jsonwebtoken');

const generateToken = (id, role) => {
    return jwt.sign({ id, role }, process.env.JWT_SECRET, {
        expiresIn: '30d',
    });
};

const registerUser = async (req, res) => {
    try {
        const { name, email, password, role } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({ message: 'Name, email, and password are required' });
        }

        const userExists = await User.findOne({ email });
        if (userExists) {
            return res.status(400).json({ message: 'User already exists' });
        }

        // Only allow viewer/analyst self-registration; admin must be promoted manually
        const allowedRoles = ['viewer', 'analyst'];
        const assignedRole = allowedRoles.includes(role) ? role : 'viewer';

        const user = await User.create({ name, email, password, role: assignedRole });

        if (user) {
            return res.status(201).json({
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                token: generateToken(user._id, user.role),
            });
        }

        return res.status(400).json({ message: 'Invalid user data' });
    } catch (error) {
        console.error('[AUTH] Registration error:', error.message);
        return res.status(500).json({ message: 'Server error during registration. Please try again.' });
    }
};

const authUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: 'Email and password are required' });
        }

        console.log(`[AUTH] Login attempt for: ${email}`);

        const user = await User.findOne({ email });

        if (!user) {
            console.log(`[AUTH] User not found: ${email}`);
            return res.status(401).json({ message: 'Invalid credentials. Access denied.' });
        }

        const isMatch = await user.matchPassword(password);
        console.log(`[AUTH] Password match for ${email}: ${isMatch}`);

        if (!isMatch) {
            return res.status(401).json({ message: 'Invalid credentials. Access denied.' });
        }

        return res.json({
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            token: generateToken(user._id, user.role),
        });

    } catch (error) {
        console.error('[AUTH] Login error:', error.message);
        return res.status(500).json({ message: 'Server error during authentication. Please try again.' });
    }
};

const getMe = async (req, res) => {
    try {
        const user = await User.findById(req.user._id).select('-password');
        if (!user) return res.status(404).json({ message: 'User not found' });
        return res.json(user);
    } catch (error) {
        console.error('[AUTH] GetMe error:', error.message);
        return res.status(500).json({ message: 'Server error fetching user data' });
    }
};

module.exports = { registerUser, authUser, getMe };
