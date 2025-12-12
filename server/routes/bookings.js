const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Booking = require('../models/Booking');
const Turf = require('../models/Turf');
const User = require('../models/User'); // Import User to fetch email
const { sendEmail, templates } = require('../utils/email');

// Create a Booking
router.post('/', auth, async (req, res) => {
    try {
        const { turfId, venueId, date, slots, totalPrice, paymentId } = req.body;

        const turf = await Turf.findById(turfId);
        if (!turf) return res.status(404).json({ msg: 'Turf not found' });

        // Validate Venue exists in Turf
        const venueExists = turf.venues && turf.venues.id(venueId);
        if (!venueExists) return res.status(400).json({ msg: 'Invalid Venue' });

        // Check availability for ALL requested slots
        // Check for double booking
        const existingBooking = await Booking.findOne({
            turf: turfId,
            venueId,
            date,
            status: 'confirmed',
            slots: { $in: slots }
        });

        if (existingBooking) {
            return res.status(400).json({ msg: 'Slot already booked' });
        }

        const convenienceFee = 17; // Fixed fee for now

        const booking = new Booking({
            user: req.user.id,
            turf: turfId,
            venueId,
            date,
            slots,
            totalPrice: totalPrice + convenienceFee, // Add fee to total
            paymentId: paymentId || 'OFFLINE',
            paymentStatus: paymentId ? 'paid' : 'unpaid',
            status: 'confirmed', // Assuming prepaid is confirmed
            convenienceFee,
            payoutStatus: 'pending'
        });

        const savedBooking = await booking.save();

        // Send Confirmation Email
        const user = await User.findById(req.user.id);
        if (user && user.email) {
            const emailContent = templates.bookingConfirmation(savedBooking, turf, user);
            // Fire and forget (don't await) to speed up response, or await if critical
            sendEmail({
                to: user.email,
                subject: emailContent.subject,
                text: emailContent.text,
                html: emailContent.html
            });
        }

        // Send Email to Owner
        const owner = await User.findById(turf.owner);
        if (owner && owner.email) {
            const ownerContent = templates.ownerBookingAlert(savedBooking, turf, user);
            sendEmail({
                to: owner.email,
                subject: ownerContent.subject,
                text: ownerContent.text,
                html: ownerContent.html
            });
        }

        res.json(savedBooking);

    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// Check Availability
router.get('/check-availability', async (req, res) => {
    try {
        const { turfId, venueId, date } = req.query;
        if (!turfId || !date) {
            return res.status(400).json({ msg: 'Please provide turfId and date' });
        }

        const query = {
            turf: turfId,
            date,
            status: 'confirmed'
        };

        if (venueId) {
            query.venueId = venueId;
        }

        const bookings = await Booking.find(query).select('slots -_id');

        // Flatten the array of arrays into a single array of booked slots
        // bookings = [{ slots: ['18:00', '19:00'] }, { slots: ['20:00'] }]
        // bookedSlots = ['18:00', '19:00', '20:00']
        const bookedSlots = bookings.reduce((acc, curr) => {
            return acc.concat(curr.slots);
        }, []);
        res.json(bookedSlots);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// Get My Bookings
router.get('/my-bookings', auth, async (req, res) => {
    try {
        const bookings = await Booking.find({ user: req.user.id }).populate('turf', ['name', 'location', 'images', 'venues']);
        res.json(bookings);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// Get Owner Bookings (All bookings for turfs owned by this user)
router.get('/owner-bookings', auth, async (req, res) => {
    try {
        // 1. Find all turfs owned by this user
        const turfs = await Turf.find({ owner: req.user.id }).select('_id');
        const turfIds = turfs.map(t => t._id);

        // 2. Find all bookings for these turfs
        const bookings = await Booking.find({ turf: { $in: turfIds } })
            .populate('user', ['name', 'email', 'phone']) // Get player details
            .populate('turf', ['name']) // Get turf name
            .sort({ date: -1 }); // Most recent first

        res.json(bookings);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// Cancel Booking
router.post('/:id/cancel', auth, async (req, res) => {
    try {
        const booking = await Booking.findById(req.params.id).populate('turf');
        if (!booking) return res.status(404).json({ msg: 'Booking not found' });

        // Check user ownership
        if (booking.user.toString() !== req.user.id) {
            return res.status(401).json({ msg: 'Not authorized' });
        }

        // Check availability/status
        if (booking.status === 'cancelled') {
            return res.status(400).json({ msg: 'Booking already cancelled' });
        }

        // Date check removed to allow cancellations regardless of format quirks for now

        booking.status = 'cancelled';
        await booking.save();

        // Send Cancellation Email
        const user = await User.findById(booking.user);
        if (user && user.email) {
            const emailContent = templates.bookingCancellation(booking, booking.turf);
            sendEmail({
                to: user.email,
                subject: emailContent.subject,
                text: emailContent.text,
                html: emailContent.html
            });
        }

        // Send Email to Owner
        // Need to fetch turf to get owner ID if not populated fully or just use booking.turf.owner if populated
        // The previous populate('turf') only populated default fields? No, it populates all unless specified.
        // But turf schema has owner as ObjectId.
        const owner = await User.findById(booking.turf.owner);
        if (owner && owner.email) {
            const ownerContent = templates.ownerCancellationAlert(booking, booking.turf);
            sendEmail({
                to: owner.email,
                subject: ownerContent.subject,
                text: ownerContent.text,
                html: ownerContent.html
            });
        }

        res.json(booking);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

module.exports = router;
