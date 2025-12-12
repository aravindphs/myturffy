const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Turf = require('../models/Turf');
const Booking = require('../models/Booking');

const Review = require('../models/Review');

// Get All Turfs with Filters
router.get('/', async (req, res) => {
    try {
        const { search, sport, minPrice, maxPrice, amenities } = req.query;
        let query = {};

        // 1. Search (Name or Location)
        if (search) {
            query.$or = [
                { name: { $regex: search, $options: 'i' } },
                { location: { $regex: search, $options: 'i' } }
            ];
        }

        // 2. Sport Filter (Check main sports array OR venue sports)
        if (sport) {
            query.$or = [
                { sports: { $in: [sport] } },
                { "venues.sport": sport }, // Access venue-level sport
                { "venues.sports": { $in: [sport] } } // Access venue-level sports array
            ];
        }

        // 3. Price Filter (Range)
        if (minPrice || maxPrice) {
            query.pricePerHour = {};
            if (minPrice) query.pricePerHour.$gte = Number(minPrice);
            if (maxPrice) query.pricePerHour.$lte = Number(maxPrice);
        }

        // 4. Amenities Filter (Must have ALL selected amenities)
        if (amenities) {
            const amenitiesList = amenities.split(','); // "Parking,Water" -> ["Parking", "Water"]
            query.amenities = { $all: amenitiesList };
        }

        // 5. Availability Filter (Date & Time)
        // Note: This only checks if the SPECIFIC slot is booked. 
        // It does not yet check if the time is within operating hours (can be added in post-fetch filter).
        const { date, time } = req.query;
        if (date && time) {
            // Find bookings that conflict
            const busyBookings = await Booking.find({
                date: date,
                slots: { $in: [time] },
                status: 'confirmed'
            }).select('turf');

            const busyTurfIds = busyBookings.map(b => b.turf);

            if (busyTurfIds.length > 0) {
                // query._id = { $nin: busyTurfIds };
            }
        }

        let turfs = await Turf.find(query).lean();

        if (date && time) {
            const busyBookings = await Booking.find({
                date: date,
                slots: { $in: [time] },
                status: 'confirmed'
            }).select('turf venueId');

            turfs = turfs.filter(turf => {
                const turfBookings = busyBookings.filter(b => b.turf.toString() === turf._id.toString());
                const totalVenues = turf.venues && turf.venues.length > 0 ? turf.venues.length : 1;

                if ((!turf.venues || turf.venues.length === 0) && turfBookings.length > 0) return false;

                const bookedVenueIds = new Set(turfBookings.map(b => b.venueId.toString()));
                if (bookedVenueIds.size >= totalVenues) return false;

                return true;
            });
        }

        // Filter by Operating Hours if time is provided
        if (time) {
            const reqTime = parseInt(time.split(':')[0]); // "18:00" -> 18
            turfs = turfs.filter(t => {
                if (!t.operatingHours) return true; // Assume open if not set
                const open = parseInt(t.operatingHours.open.split(':')[0]);
                const close = parseInt(t.operatingHours.close.split(':')[0]);
                // Handle midnight crossing if needed, but for now simple comparison
                // If close < open (e.g. 18:00 to 02:00), logic is complex. 
                // MVP: Assume standard day hours.
                return reqTime >= open && reqTime < close;
            });
        }

        // Calculate dynamic ratings
        const turfIds = turfs.map(t => t._id);
        const reviews = await Review.find({ turf: { $in: turfIds } });

        const turfsWithRatings = turfs.map(turf => {
            const turfReviews = reviews.filter(r => r.turf.toString() === turf._id.toString());
            const reviewCount = turfReviews.length;
            const avgRating = reviewCount > 0
                ? (turfReviews.reduce((sum, r) => sum + r.rating, 0) / reviewCount).toFixed(1)
                : 0;

            return { ...turf, rating: avgRating, reviewCount };
        });

        res.json(turfsWithRatings);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// Get Turf by ID
router.get('/:id', async (req, res) => {
    try {
        const turf = await Turf.findById(req.params.id);
        if (!turf) return res.status(404).json({ msg: 'Turf not found' });
        res.json(turf);
    } catch (err) {
        if (err.kind === 'ObjectId') return res.status(404).json({ msg: 'Turf not found' });
        res.status(500).send('Server Error');
    }
});

// Create a Turf (Owner only)
router.post('/', auth, async (req, res) => {
    try {
        if (req.user.role !== 'owner') {
            return res.status(403).json({ msg: 'Access denied. Owners only.' });
        }

        const { name, location, description, sports, amenities, pricePerHour, images, locationDetails, specialPrices, operatingHours, venues } = req.body;

        const newTurf = new Turf({
            owner: req.user.id,
            name,
            location,
            locationDetails,
            description,
            sports,
            amenities,
            pricePerHour,
            specialPrices,
            operatingHours,
            images,
            venues
        });

        const turf = await newTurf.save();
        res.json(turf);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// Update a Turf (Owner only)
router.put('/:id', auth, async (req, res) => {
    try {
        let turf = await Turf.findById(req.params.id);
        if (!turf) return res.status(404).json({ msg: 'Turf not found' });

        // Check user is owner
        if (turf.owner.toString() !== req.user.id) {
            return res.status(401).json({ msg: 'User not authorized' });
        }

        const { name, location, description, sports, amenities, pricePerHour, images, locationDetails, specialPrices, operatingHours, venues } = req.body;

        // Update fields
        if (name) turf.name = name;
        if (location) turf.location = location;
        if (locationDetails) turf.locationDetails = locationDetails;
        if (description) turf.description = description;
        if (sports) turf.sports = sports;
        if (amenities) turf.amenities = amenities;
        if (pricePerHour) turf.pricePerHour = pricePerHour;
        if (specialPrices) turf.specialPrices = specialPrices;
        if (operatingHours) turf.operatingHours = operatingHours;
        if (images) turf.images = images;
        if (venues) turf.venues = venues;

        await turf.save();
        res.json(turf);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// Delete a Turf (Owner only)
router.delete('/:id', auth, async (req, res) => {
    try {
        const turf = await Turf.findById(req.params.id);
        if (!turf) return res.status(404).json({ msg: 'Turf not found' });

        // Check user is owner
        if (turf.owner.toString() !== req.user.id) {
            return res.status(401).json({ msg: 'User not authorized' });
        }

        await turf.deleteOne();
        res.json({ msg: 'Turf removed' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// Seed Turfs (Dev only)
router.post('/seed', async (req, res) => {
    try {
        await Turf.deleteMany({});

        // Create a dummy owner for seeding
        const User = require('../models/User'); // Import User model
        let owner = await User.findOne({ email: 'owner@example.com' });
        if (!owner) {
            const bcrypt = require('bcryptjs');
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash('password123', salt);
            owner = new User({
                name: 'Test Owner',
                email: 'owner@example.com',
                password: hashedPassword,
                role: 'owner'
            });
            await owner.save();
        }

        const sampleTurfs = [
            {
                owner: owner._id,
                name: 'Green Valley Turf',
                location: 'Downtown, City',
                locationDetails: { lat: 40.7128, lng: -74.0060, address: '123 Main St' },
                description: 'Premium turf for cricket and football.',
                sports: ['Cricket', 'Football'],
                amenities: ['Parking', 'Water', 'Floodlights'],
                pricePerHour: 1200,
                specialPrices: [
                    { days: ['Saturday', 'Sunday'], price: 1500, timeSlots: [] }
                ],
                operatingHours: { open: '06:00', close: '23:00' },
                rating: 4.8,
                images: ['https://images.unsplash.com/photo-1529900748604-07564a03e7a6?ixlib=rb-1.2.1&auto=format&fit=crop&w=1000&q=80']
            },
            {
                owner: owner._id,
                name: 'City Sports Arena',
                location: 'Westside',
                locationDetails: { lat: 34.0522, lng: -118.2437, address: '456 West Blvd' },
                description: 'State of the art facility.',
                sports: ['Badminton', 'Tennis'],
                amenities: ['Changing Room', 'Lockers'],
                pricePerHour: 800,
                operatingHours: { open: '05:00', close: '22:00' },
                rating: 4.5,
                images: ['https://images.unsplash.com/photo-1554068865-24cecd4e34b8?ixlib=rb-1.2.1&auto=format&fit=crop&w=1000&q=80']
            },
            {
                owner: owner._id,
                name: 'Champions Ground',
                location: 'North Hill',
                locationDetails: { lat: 51.5074, lng: -0.1278, address: '789 North Hills' },
                description: 'Perfect for tournaments.',
                sports: ['Football'],
                amenities: ['Floodlights', 'Cafe'],
                pricePerHour: 1500,
                operatingHours: { open: '08:00', close: '00:00' },
                rating: 4.9,
                images: ['https://images.unsplash.com/photo-1431324155629-1a6deb1dec8d?ixlib=rb-1.2.1&auto=format&fit=crop&w=1000&q=80']
            }
        ];

        await Turf.insertMany(sampleTurfs);
        res.json({ msg: 'Turfs seeded successfully' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

module.exports = router;
