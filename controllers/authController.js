const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Token banane ka function
const generateToken = (user) => jwt.sign(
    { id: user._id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
);

// 1. Signup
exports.signup = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        // 1. Basic Check
        if (!name || !email || !password)
            return res.status(400).json({ message: 'All fields required' });

        // 2. Email Validation (@gmail.com only)
        if (!email.endsWith('@gmail.com'))
            return res.status(400).json({ message: 'Only @gmail.com emails are allowed!' });

        // 3. Password Validation (Min 6, 1 Alphabet, 1 Number, 1 Symbol)
        const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d)(?=.*[@$!%*#?&])[A-Za-z\d@$!%*#?&]{6,}$/;
        if (!passwordRegex.test(password))
            return res.status(400).json({ message: 'Password must be 6+ chars, with 1 letter, 1 number, and 1 symbol.' });

        // 4. Check User Exists
        const existing = await User.findOne({ email });
        if (existing) return res.status(400).json({ message: 'Email already registered!' });

        // Hash & Save
        const hashed = await bcrypt.hash(password, 10);
        const user = await User.create({ name, email, password: hashed });

        res.status(201).json({
            message: 'Signup successful',
            user: { id: user._id, name: user.name, email: user.email, role: user.role },
            token: generateToken(user)
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};
// 2. Login
exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email });
        if (!user) return res.status(401).json({ message: 'Invalid credentials' });

        const match = await bcrypt.compare(password, user.password);
        if (!match) return res.status(401).json({ message: 'Invalid credentials' });

        res.json({
            message: 'Login successful',
            user: { id: user._id, name: user.name, email: user.email, role: user.role },
            token: generateToken(user)
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// 3. Get Current User (Me)
exports.me = async (req, res) => {
    res.json(req.user);
};