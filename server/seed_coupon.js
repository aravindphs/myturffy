const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Coupon = require('./models/Coupon');

dotenv.config();

const seedCoupon = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('MongoDB Connected...');

        const code = 'WELCOME50';

        // Delete if exists
        await Coupon.deleteOne({ code });

        const coupon = new Coupon({
            code: 'WELCOME50',
            discountType: 'flat',
            discountValue: 50,
            isActive: true
        });

        await coupon.save();
        console.log('Coupon WELCOME50 Created!');
        process.exit();
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};

seedCoupon();
