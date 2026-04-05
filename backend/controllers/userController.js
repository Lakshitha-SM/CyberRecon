const User = require('../models/User');

// @desc    Get all users
// @route   GET /api/users
// @access  Private/Admin
const getUsers = async (req, res) => {
    try {
        const users = await User.find({}).select('-password');
        res.json(users);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Create a new user (Admin only)
// @route   POST /api/users
// @access  Private/Admin
const createUser = async (req, res) => {
    try {
        const { name, email, password, role } = req.body;

        // ── Validate required fields ──────────────────────────────────────
        if (!name || !email || !password) {
            return res.status(400).json({ message: 'Name, email, and password are required.' });
        }
        if (password.length < 6) {
            return res.status(400).json({ message: 'Password must be at least 6 characters.' });
        }

        // ── Duplicate check ───────────────────────────────────────────────
        const userExists = await User.findOne({ email: email.toLowerCase().trim() });
        if (userExists) {
            return res.status(400).json({ message: 'An operative with that email already exists.' });
        }

        // ── Sanitize role (admin cannot be set via public route but this is admin-only) ──
        const allowedRoles = ['viewer', 'analyst', 'admin'];
        const assignedRole = allowedRoles.includes(role) ? role : 'viewer';

        // ── Create user (bcrypt pre-save hook runs automatically) ─────────
        const user = await User.create({
            name:     name.trim(),
            email:    email.toLowerCase().trim(),
            password,
            role:     assignedRole,
        });

        return res.status(201).json({
            _id:   user._id,
            name:  user.name,
            email: user.email,
            role:  user.role,
            createdAt: user.createdAt,
        });

    } catch (error) {
        console.error('[USER] createUser error:', error.message);
        // Handle Mongoose duplicate-key race condition
        if (error.code === 11000) {
            return res.status(400).json({ message: 'An operative with that email already exists.' });
        }
        return res.status(500).json({ message: 'Server error while creating operative. Please try again.' });
    }
};

// @desc    Update user role
// @route   PUT /api/users/:id/role
// @access  Private/Admin
const updateUserRole = async (req, res) => {
    try {
        const { role } = req.body;
        const allowed = ['viewer', 'analyst', 'admin'];
        if (!allowed.includes(role)) {
            return res.status(400).json({ message: 'Invalid role. Must be viewer, analyst, or admin.' });
        }
        const user = await User.findByIdAndUpdate(
            req.params.id,
            { role },
            { new: true }
        ).select('-password');
        if (!user) return res.status(404).json({ message: 'User not found' });
        res.json(user);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete user
// @route   DELETE /api/users/:id
// @access  Private/Admin
const deleteUser = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);

        if (user) {
            await User.deleteOne({ _id: user._id });
            res.json({ message: 'User removed' });
        } else {
            res.status(404).json({ message: 'User not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    getUsers,
    createUser,
    updateUserRole,
    deleteUser,
};
