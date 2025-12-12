const mongoose = require('mongoose');

const BookingSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    turf: { type: mongoose.Schema.Types.ObjectId, ref: 'Turf', required: true },
    venueId: { type: mongoose.Schema.Types.ObjectId, required: true }, // Specific court/venue ID
    date: { type: String, required: true }, // Simple date string YYYY-MM-DD
    slots: { type: [String], required: true }, // Array of time slots e.g. ["18:00", "19:00"]
    totalPrice: { type: Number, required: true },
    status: { type: String, enum: ['confirmed', 'cancelled', 'pending'], default: 'pending' },
    paymentId: { type: String }, // Razorpay Payment ID
    paymentStatus: { type: String, enum: ['paid', 'unpaid'], default: 'unpaid' },
    convenienceFee: { type: Number, default: 0 },
    payoutStatus: { type: String, enum: ['pending', 'paid'], default: 'pending' }
}, { timestamps: true });

module.exports = mongoose.model('Booking', BookingSchema);
