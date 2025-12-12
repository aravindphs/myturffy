const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const User = require('../models/User');
const Turf = require('../models/Turf');

// Toggle Favorite
router.post('/favorites/:turfId', auth, async (req, res) => {
    try {
        const user = await User.findById(req.user.id);
        const turfId = req.params.turfId;

        if (user.favorites.includes(turfId)) {
            // Remove
            user.favorites = user.favorites.filter(id => id.toString() !== turfId);
            await user.save();
            return res.json({ msg: 'Removed from favorites', type: 'removed', favorites: user.favorites });
        } else {
            // Add
            user.favorites.push(turfId);
            await user.save();
            return res.json({ msg: 'Added to favorites', type: 'added', favorites: user.favorites });
        }
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// Get User Favorites
router.get('/favorites', auth, async (req, res) => {
    try {
        const user = await User.findById(req.user.id).populate('favorites');
        res.json(user.favorites);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// Get User Profile
router.get('/:id', auth, async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) return res.status(404).json({ msg: 'User not found' });
        res.json(user);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// Update User Profile
router.put('/:id', auth, async (req, res) => {
    const { name, email, phone, age, gender, city } = req.body;

    if (req.user.id !== req.params.id) {
        return res.status(401).json({ msg: 'User not authorized' });
    }

    try {
        let user = await User.findById(req.params.id);
        if (!user) return res.status(404).json({ msg: 'User not found' });

        if (name) user.name = name;
        if (email) user.email = email;
        if (phone) user.phone = phone;
        if (age) user.age = age;
        if (gender) user.gender = gender;
        if (city) user.city = city;

        await user.save();
        res.json(user);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

module.exports = router;
