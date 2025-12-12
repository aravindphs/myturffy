const express = require('express');
const router = express.Router();
const Razorpay = require('razorpay');
const crypto = require('crypto');
const auth = require('../middleware/auth');

// Initialize Razorpay
const razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET
});

// Create Order
router.post('/orders', auth, async (req, res) => {
    try {
        const { amount } = req.body; // Amount in rupees

        if (!amount) return res.status(400).send("Amount is required");

        const options = {
            amount: Math.round(amount * 100), // Amount in paise (ensure integer)
            currency: "INR",
            receipt: "receipt_" + Date.now(),
        };

        const order = await razorpay.orders.create(options);
        res.json(order);
    } catch (error) {
        console.error("Razorpay Order Error:", error);
        res.status(500).send("Error creating order");
    }
});

// Verify Payment
router.post('/verify', auth, async (req, res) => {
    try {
        const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

        const body = razorpay_order_id + "|" + razorpay_payment_id;

        const expectedSignature = crypto
            .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
            .update(body.toString())
            .digest('hex');

        if (expectedSignature === razorpay_signature) {
            res.json({
                message: "Payment verified successfully",
                success: true,
                paymentId: razorpay_payment_id
            });
        } else {
            res.status(400).json({ message: "Invalid signature", success: false });
        }
    } catch (error) {
        console.error("Razorpay Verify Error:", error);
        res.status(500).send("Error verifying payment");
    }
});

// Get Key ID
router.get('/key', auth, (req, res) => {
    res.json({ key: process.env.RAZORPAY_KEY_ID });
});

module.exports = router;
