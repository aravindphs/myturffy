const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Review = require('../models/Review');
const Turf = require('../models/Turf');

// @route   POST api/reviews
// @desc    Add a review
// @access  Private
router.post('/', auth, async (req, res) => {
    const { turfId, rating, comment } = req.body;
    console.log("Review Request:", req.body, "User:", req.user.id);

    try {
        // Check if Turf exists
        const turf = await Turf.findById(turfId);
        if (!turf) {
            return res.status(404).json({ msg: 'Turf not found' });
        }

        // 1. Prevent Owner from reviewing their own turf
        if (turf.owner.toString() === req.user.id) {
            return res.status(403).json({ msg: 'You cannot review your own turf' });
        }

        // 2. Prevent Duplicate Reviews
        const existingReview = await Review.findOne({ user: req.user.id, turf: turfId });
        if (existingReview) {
            return res.status(400).json({ msg: 'You have already reviewed this turf' });
        }

        const newReview = new Review({
            user: req.user.id,
            turf: turfId,
            rating,
            comment
        });

        const review = await newReview.save();

        // Populate user details for immediate display
        await review.populate('user', ['name']);

        res.json(review);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ msg: 'Server Error: ' + err.message });
    }
});

// @route   GET api/reviews/:turfId
// @desc    Get all reviews for a turf
// @access  Public
router.get('/:turfId', async (req, res) => {
    try {
        const reviews = await Review.find({ turf: req.params.turfId })
            .populate('user', ['name'])
            .sort({ date: -1 });
        res.json(reviews);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

module.exports = router;
