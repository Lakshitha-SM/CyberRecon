const express = require('express');
const router = express.Router();
const { getUsers, createUser, updateUserRole, deleteUser } = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRole } = require('../middleware/authorizeRole');

// All user-management routes require auth + admin role
router.use(protect);
router.use(authorizeRole(['admin']));

// GET /api/users        — list all users
// POST /api/users       — create a new user (admin)
router.route('/')
    .get(getUsers)
    .post(createUser);

// PUT /api/users/:id/role   — update a specific user's role
router.put('/:id/role', updateUserRole);

// DELETE /api/users/:id     — remove a user
router.delete('/:id', deleteUser);

module.exports = router;
