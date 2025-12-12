const mongoose = require('mongoose');

const OwnerRequestSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // Optional, if logged in
    name: { type: String, required: true },
    email: { type: String }, // Optional contact email
    phone: { type: String, required: true },
    city: { type: String, required: true },
    turfName: { type: String, required: true },
    status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('OwnerRequest', OwnerRequestSchema);
