const express = require('express');
const passport = require('passport');
const jwt = require('jsonwebtoken');
const { signup, login, me } = require('../controllers/authController');
const { protect } = require('../middleware/auth');

const router = express.Router();

// Normal Signup/Login routes
router.post('/signup', signup);
router.post('/login', login);
router.get('/me', protect, me);

// GitHub OAuth routes
router.get('/github', passport.authenticate('github', { scope: ['user:email'] }));

router.get('/github/callback',
    passport.authenticate('github', { session: false, failureRedirect: '/' }),
    (req, res) => {
        // Token generate karo
        const token = jwt.sign(
            { id: req.user._id, role: req.user.role },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
        );
        // Frontend pe redirect karo token ke saath
        res.redirect(`${process.env.CLIENT_URL}/index.html?token=${token}`);
    }
);

module.exports = router;