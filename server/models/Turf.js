const mongoose = require('mongoose');

const TurfSchema = new mongoose.Schema({
    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    name: { type: String, required: true },
    location: { type: String, required: true },
    locationDetails: {
        lat: { type: Number },
        lng: { type: Number },
        address: { type: String }
    },
    description: { type: String },
    sports: [String], // e.g., 'Cricket', 'Football'
    amenities: [String], // e.g., 'Parking', 'Water'
    pricePerHour: { type: Number, required: true },
    specialPrices: [{
        days: [String], // e.g., ['Saturday', 'Sunday']
        timeSlots: [String], // e.g., ['18:00 - 19:00']
        startTime: String, // e.g. "18:00"
        endTime: String, // e.g. "20:00"
        price: Number
    }],
    venues: [{
        name: { type: String, required: true },
        sports: [String], // Changed from sport: String to allow multiple
        pricePerHour: { type: Number } // Optional specific price
    }],
    operatingHours: {
        open: { type: String, default: '06:00' },
        close: { type: String, default: '23:00' }
    },
    rating: { type: Number, default: 0 },
    images: [String],
    reviews: [{
        user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        rating: { type: Number },
        comment: { type: String }
    }],
    verified: { type: Boolean, default: false },
    isVisible: { type: Boolean, default: true },
    featured: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.model('Turf', TurfSchema);
