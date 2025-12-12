const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { sendEmail, templates } = require('../utils/email');

// Remove local transporter setup


// Register User (Step 1: Send OTP)
router.post('/register', async (req, res) => {
    try {
        const { name, email, password, role } = req.body;

        let user = await User.findOne({ email });
        if (user) {
            if (!user.isVerified) {
                // Resend OTP if user exists but not verified (optional improvement)
                // For now, simple error or update logic? 
                // Let's allow re-registering if unverified, acts as resend.
                // Generate new OTP
                const otp = Math.floor(100000 + Math.random() * 900000).toString();
                const otpExpires = Date.now() + 10 * 60 * 1000; // 10 mins

                const salt = await bcrypt.genSalt(10);
                user.password = await bcrypt.hash(password, salt);
                user.name = name;
                user.role = role;
                user.otp = otp;
                user.otpExpires = otpExpires;
                await user.save();

                await user.save();

                const emailContent = templates.otp(otp);
                await sendEmail({
                    to: email,
                    subject: emailContent.subject,
                    text: emailContent.text,
                    html: emailContent.html
                });
                return res.json({ msg: 'Verification code sent', email });
            }
            return res.status(400).json({ msg: 'User already exists' });
        }

        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        const otpExpires = Date.now() + 10 * 60 * 1000; // 10 mins

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        user = new User({
            name,
            email,
            password: hashedPassword,
            role,
            isVerified: false,
            otp,
            otpExpires
        });

        await user.save();
        const emailContent = templates.otp(otp);
        await sendEmail({
            to: email,
            subject: emailContent.subject,
            text: emailContent.text,
            html: emailContent.html
        });

        res.json({ msg: 'Verification code sent', email });

    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

// Verify OTP (Step 2: Verify & Login)
router.post('/verify-otp', async (req, res) => {
    const { email, otp } = req.body;
    try {
        const user = await User.findOne({ email }).select('+otp +otpExpires');
        if (!user) return res.status(400).json({ msg: 'User not found' });

        if (user.isVerified) return res.status(400).json({ msg: 'User already verified' });

        if (user.otp !== otp) {
            return res.status(400).json({ msg: 'Invalid Code' });
        }
        if (user.otpExpires < Date.now()) {
            return res.status(400).json({ msg: 'Code Expired' });
        }

        user.isVerified = true;
        user.otp = undefined;
        user.otpExpires = undefined;
        await user.save();

        const payload = {
            user: {
                id: user.id,
                role: user.role
            }
        };

        jwt.sign(payload, 'secret_token_123', { expiresIn: 360000 }, (err, token) => {
            if (err) throw err;
            res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
        });

    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

// Login
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        let user = await User.findOne({ email });
        if (!user) return res.status(400).json({ msg: 'Invalid Credentials' });

        if (!user.isVerified && !user.googleId) {
            return res.status(400).json({ msg: 'Please verify your email first' });
        }

        // Allow social users to login even if password field is missing/mismatch if they have a password set?
        // If query provides password, assume password login intended
        if (password) {
            if (!user.password) return res.status(400).json({ msg: 'Invalid Credentials' }); // Social user w/o password
            const isMatch = await bcrypt.compare(password, user.password);
            if (!isMatch) return res.status(400).json({ msg: 'Invalid Credentials' });
        }

        const payload = {
            user: {
                id: user.id,
                role: user.role
            }
        };

        jwt.sign(payload, 'secret_token_123', { expiresIn: 360000 }, (err, token) => {
            if (err) throw err;
            res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
        });

    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

// Forgot Password
router.post('/forgot-password', async (req, res) => {
    const { email } = req.body;
    try {
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(404).json({ msg: 'User not found' });
        }

        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        const otpExpires = Date.now() + 10 * 60 * 1000; // 10 mins

        user.otp = otp;
        user.otpExpires = otpExpires;
        await user.save();

        const emailContent = templates.otp(otp);
        await sendEmail({
            to: email,
            subject: emailContent.subject,
            text: emailContent.text,
            html: emailContent.html
        });

        res.json({ msg: 'OTP sent to email' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

// Reset Password
router.post('/reset-password', async (req, res) => {
    const { email, otp, newPassword } = req.body;
    try {
        const user = await User.findOne({ email }).select('+otp +otpExpires');
        if (!user) return res.status(400).json({ msg: 'User not found' });

        if (user.otp !== otp) {
            return res.status(400).json({ msg: 'Invalid Code' });
        }
        if (user.otpExpires < Date.now()) {
            return res.status(400).json({ msg: 'Code Expired' });
        }

        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(newPassword, salt);

        user.otp = undefined;
        user.otpExpires = undefined;

        // If they verified via OTP, they are verified.
        if (!user.isVerified) user.isVerified = true;

        await user.save();

        res.json({ msg: 'Password Reset Successful' });

    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

// Social Login Helper (Google Only)
const socialLogin = async (res, email, name, socialId, provider, avatar) => {
    try {
        let user = await User.findOne({ email });

        if (user) {
            // Link google ID if not linked
            if (provider === 'google' && !user.googleId) {
                user.googleId = socialId;
                if (avatar && !user.avatar) user.avatar = avatar;
                if (!user.isVerified) user.isVerified = true; // Trust Google verified emails
                await user.save();
            }
        } else {
            // Create new user
            user = new User({
                name,
                email,
                avatar,
                role: 'user', // Default role
                [provider + 'Id']: socialId,
                isVerified: true // Trust Google
            });
            await user.save();
        }

        const payload = {
            user: {
                id: user.id,
                role: user.role
            }
        };

        jwt.sign(payload, 'secret_token_123', { expiresIn: 360000 }, (err, token) => {
            if (err) throw err;
            res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role, avatar: user.avatar } });
        });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
};

// Google Login
router.post('/google', async (req, res) => {
    const { token } = req.body;
    try {
        const ticket = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${token}`);
        const payload = await ticket.json();

        if (payload.error_description) {
            return res.status(400).json({ msg: 'Invalid Google Token' });
        }

        const { email, name, sub: googleId, picture } = payload;
        await socialLogin(res, email, name, googleId, 'google', picture);

    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

module.exports = router;
