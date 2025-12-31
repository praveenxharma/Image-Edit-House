const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const router = express.Router();

// Register
router.post('/register', async (req, res) => {
    try {
        const { username, email, password, role } = req.body;
        // Check if user exists (Optional as unique index handles it, but good for error msg)
        const existingUser = await User.findOne({ $or: [{ username }, { email }] });
        if (existingUser) return res.status(400).json({ error: 'Username or Email already exists' });

        const hashedPassword = await bcrypt.hash(password, 10);
        // Force role to 'user' for public registration
        const user = await User.create({ username, email, password: hashedPassword, role: 'user' });
        res.json({ message: 'User registered' });
    } catch (err) {
        console.log('REGISTRATION ERROR:', err.message);
        console.log(err);
        res.status(500).json({ error: 'Registration failed' });
    }
});

// Login
router.post('/login', async (req, res) => {
    try {
        const { username, password } = req.body;
        const user = await User.findOne({ username });
        if (!user || !await bcrypt.compare(password, user.password)) {
            return res.status(400).json({ error: 'Invalid credentials' });
        }

        // Mongoose uses _id
        const token = jwt.sign({ id: user._id, role: user.role }, 'secret_key_123');
        res.json({ token, role: user.role });
    } catch (err) {
        res.status(500).json({ error: 'Login failed' });
    }
});


// List all admins
router.get('/admins', async (req, res) => {
    try {
        const admins = await User.find({ role: 'admin' }).select('-password');
        res.json(admins);
    } catch (err) {
        res.status(500).json({ error: 'Failed to fetch admins' });
    }
});

// Add new admin
router.post('/add-admin', async (req, res) => {
    try {
        const { username, email, password } = req.body;
        const existingUser = await User.findOne({ $or: [{ username }, { email }] });
        if (existingUser) return res.status(400).json({ error: 'Username or Email already exists' });

        const hashedPassword = await bcrypt.hash(password, 10);
        await User.create({ username, email, password: hashedPassword, role: 'admin' });
        res.json({ message: 'Admin added successfully' });
    } catch (err) {
        res.status(500).json({ error: 'Failed to add admin' });
    }
});

// Remove admin
router.delete('/remove-admin/:id', async (req, res) => {
    try {
        const admin = await User.findById(req.params.id);
        if (!admin) return res.status(404).json({ error: 'Admin not found' });
        if (admin.isRoot) return res.status(403).json({ error: 'Cannot remove Root Admin' });

        await User.findByIdAndDelete(req.params.id);
        res.json({ message: 'Admin removed successfully' });
    } catch (err) {
        res.status(500).json({ error: 'Failed to remove admin' });
    }
});

module.exports = router;
