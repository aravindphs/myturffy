const express = require('express');
const router = express.Router();
const OwnerRequest = require('../models/OwnerRequest');
const User = require('../models/User');
const auth = require('../middleware/auth');

const Review = require('../models/Review');
const Booking = require('../models/Booking');
const Turf = require('../models/Turf');
const Announcement = require('../models/Announcement');
const { sendEmail, templates } = require('../utils/email');

// --- Analytics ---
router.get('/analytics', auth, async (req, res) => {
    try {
        // Total Revenue (Total Price of all confirmed bookings)
        const bookings = await Booking.find({ status: 'confirmed' });
        const totalRevenue = bookings.reduce((acc, curr) => acc + curr.totalPrice, 0);

        // Booking Trends (Last 7 days)
        const last7Days = [...Array(7)].map((_, i) => {
            const d = new Date();
            d.setDate(d.getDate() - i);
            return d.toISOString().split('T')[0];
        }).reverse();

        const trends = await Promise.all(last7Days.map(async date => {
            const count = await Booking.countDocuments({ date, status: 'confirmed' });
            return { date, count };
        }));

        // Top 5 Turfs by Revenue
        // (Simplified aggregation for MVP)
        const turfs = await Turf.find();
        const turfStats = await Promise.all(turfs.map(async turf => {
            const turfBookings = await Booking.find({ turf: turf._id, status: 'confirmed' });
            const revenue = turfBookings.reduce((acc, curr) => acc + curr.totalPrice, 0);
            return { name: turf.name, revenue, bookings: turfBookings.length };
        }));
        const topTurfs = turfStats.sort((a, b) => b.revenue - a.revenue).slice(0, 5);

        res.json({
            totalRevenue,
            totalBookings: bookings.length,
            trends,
            topTurfs
        });
    } catch (err) {
        console.error(err);
        res.status(500).send("Server Error");
    }
});

// --- Turf Management ---
router.post('/turf-action/:id', auth, async (req, res) => {
    try {
        const { action } = req.body; // verify, hide, feature
        const turf = await Turf.findById(req.params.id);
        if (!turf) return res.status(404).json({ msg: "Turf not found" });

        if (action === 'verify') turf.verified = !turf.verified;
        if (action === 'hide') turf.isVisible = !turf.isVisible;
        if (action === 'feature') turf.featured = !turf.featured;

        await turf.save();
        res.json(turf);
    } catch (err) {
        res.status(500).send("Server Error");
    }
});

// --- User Management ---
router.get('/users', auth, async (req, res) => {
    try {
        const users = await User.find().select('-password');
        res.json(users);
    } catch (err) {
        res.status(500).send("Server Error");
    }
});

router.post('/user-action/:id', auth, async (req, res) => {
    try {
        const { action } = req.body; // suspend, ban, activate
        const user = await User.findById(req.params.id);
        if (!user) return res.status(404).json({ msg: "User not found" });

        if (action === 'suspend') user.status = 'suspended';
        if (action === 'ban') user.status = 'banned';
        if (action === 'activate') user.status = 'active';

        await user.save();
        res.json(user);
    } catch (err) {
        res.status(500).send("Server Error");
    }
});

// --- Content Moderation ---
router.post('/announcements', auth, async (req, res) => {
    try {
        const { message } = req.body;
        // Disable old active announcements
        await Announcement.updateMany({}, { isActive: false });

        const newAnnouncement = new Announcement({ message });
        await newAnnouncement.save();
        res.json(newAnnouncement);
    } catch (err) {
        res.status(500).send("Server Error");
    }
});

router.get('/active-announcement', async (req, res) => {
    try {
        const announcement = await Announcement.findOne({ isActive: true }).sort({ createdAt: -1 });
        res.json(announcement);
    } catch (err) {
        res.status(500).send("Server Error");
    }
});

// --- Owner Requests (Preserve existing logic) ---
router.get('/requests', auth, async (req, res) => {
    try {
        const requests = await OwnerRequest.find().sort({ createdAt: -1 });
        res.json(requests);
    } catch (err) {
        console.error(err.message);
        res.status(500).send("Server Error");
    }
});

router.post('/request-action/:id', auth, async (req, res) => {
    try {
        const { action, userId } = req.body;
        const request = await OwnerRequest.findById(req.params.id);
        if (!request) return res.status(404).json({ msg: "Request not found" });

        if (action === 'approve') {
            request.status = 'approved';
            if (userId) {
                const user = await User.findById(userId);
                if (user) {
                    user.role = 'owner';
                    await user.save();
                }
            }
        } else if (action === 'reject') {
            request.status = 'rejected';
        }

        await request.save();
        res.json({ msg: `Request ${action}d successfully` });
    } catch (err) {
        console.error(err.message);
        res.status(500).send("Server Error");
    }
});

// --- Admin Turf List ---
router.get('/turfs', auth, async (req, res) => {
    try {
        const turfs = await Turf.find().populate('owner', 'name email phone');
        res.json(turfs);
    } catch (err) {
        res.status(500).send("Server Error");
    }
});

// --- Finance ---
router.get('/finance', auth, async (req, res) => {
    try {
        const bookings = await Booking.find({
            status: 'confirmed',
            payoutStatus: { $ne: 'paid' } // Fetch pending/undefined
        })
            .populate('turf', 'name')
            .populate('user', 'name')
            .sort({ date: -1 });
        res.json(bookings);
    } catch (err) {
        res.status(500).send("Server Error");
    }
});

router.post('/payout/:id', auth, async (req, res) => {
    try {
        const booking = await Booking.findByIdAndUpdate(
            req.params.id,
            { payoutStatus: 'paid' },
            { new: true }
        );
        if (!booking) return res.status(404).json({ msg: "Booking not found" });

        res.json(booking);
    } catch (err) {
        console.error("Payout Error:", err);
        res.status(500).json({ msg: "Server Error", error: err.message });
    }
});

// --- Broadcast Email ---
router.post('/broadcast-email', auth, async (req, res) => {
    try {
        const { subject, message, role = 'all' } = req.body;

        // Fetch users based on role
        let query = {};
        if (role !== 'all') query.role = role;

        const users = await User.find(query).select('email name');

        // Loop and send emails (Consider bulk sending or limits for production)
        const emailContent = templates.promotionalOffer(subject, message);

        // Parallel execution for speed, but throttle in real production
        const sendPromises = users.map(user => {
            if (user.email) {
                return sendEmail({
                    to: user.email,
                    subject: emailContent.subject,
                    text: emailContent.text,
                    html: emailContent.html
                });
            }
        });

        await Promise.all(sendPromises);

        res.json({ msg: `Emails sent to ${users.length} users` });
    } catch (err) {
        console.error("Broadcast Error:", err);
        res.status(500).send("Server Error");
    }
});

module.exports = router;
