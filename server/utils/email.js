const nodemailer = require('nodemailer');

// Create Transporter (Zoho Zeptomail or Gmail based on ENV)
const createTransporter = () => {
    // For Production: Zoho Zeptomail
    if (process.env.NODE_ENV === 'production') {
        return nodemailer.createTransport({
            host: "smtp.zeptomail.in",
            port: 587,
            auth: {
                user: process.env.ZEPTO_USER,
                pass: process.env.ZEPTO_PASS
            }
        });
    }

    // For Development: Gmail (or Zepto if keys provided in dev)
    return nodemailer.createTransport({
        service: 'gmail',
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS
        }
    });
};

const sendEmail = async ({ to, subject, html, text }) => {
    const transporter = createTransporter();

    const mailOptions = {
        from: process.env.EMAIL_FROM || process.env.EMAIL_USER, // e.g., "noreply@sportsturfpro.com"
        to,
        subject,
        text,
        html
    };

    try {
        const info = await transporter.sendMail(mailOptions);
        console.log('Email sent: ' + info.response);
        return info;
    } catch (error) {
        console.error('Error sending email:', error);
        // Don't throw error to prevent crashing main flow, just log it.
        // Or return false
        return null;
    }
};

// Templates
const templates = {
    otp: (otp) => ({
        subject: 'Verify Your Email - SportsTurfPro',
        text: `Your verification code is: ${otp}. Valid for 10 mins.`,
        html: `
            <div style="font-family: Arial, sans-serif; padding: 20px; color: #333;">
                <h2 style="color: #2E7D32;">Verify Your Account</h2>
                <p>Use the code below to complete your registration:</p>
                <h1 style="background: #e8f5e9; padding: 10px 20px; display: inline-block; border-radius: 8px; color: #1b5e20;">${otp}</h1>
                <p>This code is valid for 10 minutes.</p>
            </div>
        `
    }),
    bookingConfirmation: (booking, turf, user) => ({
        subject: `Booking Confirmed! - ${turf.name}`,
        text: `Your booking for ${turf.name} on ${booking.date} is confirmed. Slots: ${booking.slots.join(', ')}. Total: ₹${booking.totalPrice}.`,
        html: `
            <div style="font-family: Arial, sans-serif; padding: 20px; color: #333; max-width: 600px; margin: 0 auto; border: 1px solid #eee; border-radius: 10px;">
                <div style="text-align: center; border-bottom: 2px solid #2E7D32; padding-bottom: 20px; margin-bottom: 20px;">
                    <h2 style="color: #2E7D32; margin: 0;">Booking Confirmed!</h2>
                    <p style="color: #666;">Get ready to play!</p>
                </div>
                
                <div style="background: #f9f9f9; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
                    <h3 style="margin-top: 0;">${turf.name}</h3>
                    <p><strong>Location:</strong> ${turf.location}</p>
                    <p><strong>Date:</strong> ${new Date(booking.date).toDateString()}</p>
                    <p><strong>Slots:</strong> ${booking.slots.join(', ')}</p>
                    ${booking.venueId && turf.venues ? `<p><strong>Court:</strong> ${turf.venues.find(v => v._id.toString() === booking.venueId.toString())?.name || 'Standard'}</p>` : ''}
                </div>

                <div style="display: flex; justify-content: space-between; font-weight: bold; font-size: 1.2em; border-top: 1px dashed #ccc; padding-top: 10px;">
                    <span>Total Paid:</span>
                    <span style="color: #2E7D32;">₹${booking.totalPrice}</span>
                </div>

                <div style="text-align: center; margin-top: 30px;">
                    <a href="https://sportsturfpro.com/bookings" style="background: #2E7D32; color: white; padding: 12px 25px; text-decoration: none; border-radius: 5px; font-weight: bold;">View Booking</a>
                </div>
            </div>
        `
    }),
    bookingCancellation: (booking, turf) => ({
        subject: `Booking Cancelled - ${turf.name}`,
        text: `Your booking for ${turf.name} on ${booking.date} has been cancelled.`,
        html: `
            <div style="font-family: Arial, sans-serif; padding: 20px; color: #333;">
                <h2 style="color: #d32f2f;">Booking Cancelled</h2>
                <p>Your booking details:</p>
                <ul>
                    <li><strong>Turf:</strong> ${turf.name}</li>
                    <li><strong>Date:</strong> ${new Date(booking.date).toDateString()}</li>
                    <li><strong>Slots:</strong> ${booking.slots.join(', ')}</li>
                </ul>
                <p>Refunds (if applicable) will be processed within 5-7 business days.</p>
            </div>
        `
    }),
    ownerBookingAlert: (booking, turf, user) => ({
        subject: `New Booking! - ${turf.name}`,
        text: `New booking received for ${booking.date}. Slots: ${booking.slots.join(', ')}. User: ${user.name} (${user.phone || user.email}).`,
        html: `
            <div style="font-family: Arial, sans-serif; padding: 20px; color: #333; border-left: 4px solid #2E7D32;">
                <h2 style="color: #2E7D32;">New Booking Received</h2>
                <p><strong>Turf:</strong> ${turf.name}</p>
                <p><strong>Date:</strong> ${new Date(booking.date).toDateString()}</p>
                <p><strong>Slots:</strong> ${booking.slots.join(', ')}</p>
                <hr style="border: 0; border-top: 1px solid #eee; margin: 15px 0;">
                <p><strong>Player:</strong> ${user.name}</p>
                <p><strong>Contact:</strong> ${user.phone || 'N/A'} / ${user.email}</p>
                <p><strong>Amount:</strong> ₹${booking.totalPrice}</p>
            </div>
        `
    }),
    ownerCancellationAlert: (booking, turf) => ({
        subject: `Booking Cancelled - ${turf.name}`,
        text: `Booking for ${booking.date} slots ${booking.slots.join(', ')} has been cancelled.`,
        html: `
            <div style="font-family: Arial, sans-serif; padding: 20px; color: #333; border-left: 4px solid #d32f2f;">
                <h2 style="color: #d32f2f;">Booking Cancelled</h2>
                <p>The following slot is now open:</p>
                <p><strong>Turf:</strong> ${turf.name}</p>
                <p><strong>Date:</strong> ${new Date(booking.date).toDateString()}</p>
                <p><strong>Slots:</strong> ${booking.slots.join(', ')}</p>
            </div>
        `
    }),
    promotionalOffer: (offerSubject, offerMessage) => ({
        subject: offerSubject,
        text: offerMessage,
        html: `
            <div style="font-family: Arial, sans-serif; padding: 20px; color: #333; background: #fdfdfd;">
                <div style="text-align: center; padding: 20px; background: #fff; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.05);">
                    <h2 style="color: #FF9800; text-transform: uppercase; letter-spacing: 1px;">Exclusive Offer!</h2>
                    <p style="font-size: 1.1em; line-height: 1.6;">${offerMessage}</p>
                    <a href="https://sportsturfpro.com" style="display: inline-block; background: #2E7D32; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; font-weight: bold; margin-top: 20px;">Book Now</a>
                </div>
            </div>
        `
    })
};

module.exports = { sendEmail, templates };
