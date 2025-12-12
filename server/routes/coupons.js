const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Coupon = require('../models/Coupon');

// @route   POST api/coupons
// @desc    Create a new coupon (Owner only - for now anyone authenticated can create for demo)
// @access  Private
router.post('/', auth, async (req, res) => {
    // In a real app, restrict this to Admin or Owner
    // if (req.user.role !== 'owner') return res.status(403).json({ msg: 'Access denied' });

    try {
        const { code, discountType, discountValue, maxDiscount, expiryDate } = req.body;

        let coupon = await Coupon.findOne({ code });
        if (coupon) {
            return res.status(400).json({ msg: 'Coupon code already exists' });
        }

        coupon = new Coupon({
            owner: req.user.id,
            code,
            discountType,
            discountValue,
            maxDiscount,
            expiryDate
        });

        await coupon.save();
        res.json(coupon);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   GET api/coupons
// @desc    Get all coupons for the logged-in owner
// @access  Private (Owner)
router.get('/', auth, async (req, res) => {
    try {
        // In a real app, strict check: if (req.user.role !== 'owner') ...
        const coupons = await Coupon.find({ owner: req.user.id }).sort({ date: -1 });
        res.json(coupons);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   DELETE api/coupons/:id
// @desc    Delete a coupon
// @access  Private (Owner)
router.delete('/:id', auth, async (req, res) => {
    try {
        const coupon = await Coupon.findById(req.params.id);

        if (!coupon) {
            return res.status(404).json({ msg: 'Coupon not found' });
        }

        // Check user
        if (coupon.owner.toString() !== req.user.id) {
            return res.status(401).json({ msg: 'User not authorized' });
        }

        await coupon.deleteOne();

        res.json({ msg: 'Coupon removed' });
    } catch (err) {
        console.error(err.message);
        if (err.kind === 'ObjectId') {
            return res.status(404).json({ msg: 'Coupon not found' });
        }
        res.status(500).send('Server Error');
    }
});

// @route   POST api/coupons/apply
// @desc    Validate and apply coupon
// @access  Private
router.post('/apply', auth, async (req, res) => {
    const { code, originalPrice } = req.body;

    try {
        const coupon = await Coupon.findOne({ code, isActive: true });

        if (!coupon) {
            return res.status(404).json({ msg: 'Invalid Coupon Code' });
        }

        // Check Expiry
        if (coupon.expiryDate && new Date() > new Date(coupon.expiryDate)) {
            return res.status(400).json({ msg: 'Coupon Expired' });
        }

        let discount = 0;
        if (coupon.discountType === 'flat') {
            discount = coupon.discountValue;
        } else if (coupon.discountType === 'percentage') {
            discount = (originalPrice * coupon.discountValue) / 100;
            if (coupon.maxDiscount && discount > coupon.maxDiscount) {
                discount = coupon.maxDiscount;
            }
        }

        // Ensure discount doesn't exceed total (mostly handled by frontend but good to check)
        if (discount > originalPrice) discount = originalPrice;

        const finalPrice = originalPrice - discount;

        res.json({
            success: true,
            discount,
            finalPrice,
            couponCode: coupon.code
        });

    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

module.exports = router;
