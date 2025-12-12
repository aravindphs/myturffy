// Use native fetch (Node 18+)
const api = 'http://localhost:5000/api';

async function verifyCancellation() {
    try {
        console.log("1. Logging in as user...");
        const loginRes = await fetch(`${api}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: 'user1@example.com', password: 'password123' })
        });

        if (!loginRes.ok) {
            // Try creating user if login fails
            console.log("Login failed, trying signup...");
            await fetch(`${api}/auth/signup`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name: 'Test User', email: 'user1@example.com', password: 'password123', role: 'user' })
            });
            // Retry login logic omitted for brevity, assuming existing user
            throw new Error('Login failed. Please ensure user1@example.com exists.');
        }

        const { token } = await loginRes.json();
        console.log("Logged in.");

        console.log("2. Fetching a turf...");
        const turfsRes = await fetch(`${api}/turfs`);
        const turfs = await turfsRes.json();
        if (turfs.length === 0) throw new Error("No turfs found.");
        const turf = turfs[0];
        console.log(`Selected Turf: ${turf.name}`);

        console.log("3. Creating a Booking...");
        const bookingRes = await fetch(`${api}/bookings`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-auth-token': token
            },
            body: JSON.stringify({
                turfId: turf._id,
                date: '2025-12-25',
                slots: ['10:00'],
                totalPrice: 100,
                venueId: turf.venues && turf.venues.length > 0 ? turf.venues[0]._id : null
            })
        });

        const booking = await bookingRes.json();
        if (!booking._id) {
            console.error("Booking Failed:", booking);
            throw new Error("Failed to create booking");
        }
        console.log(`Booking Created: ${booking._id} (Status: ${booking.status})`);

        console.log("4. Cancelling the Booking...");
        const cancelRes = await fetch(`${api}/bookings/${booking._id}/cancel`, {
            method: 'POST',
            headers: { 'x-auth-token': token }
        });

        const cancelledBooking = await cancelRes.json();
        console.log(`Cancel Response: Status is ${cancelledBooking.status}`);

        if (cancelledBooking.status === 'cancelled') {
            console.log("SUCCESS: Booking status is 'cancelled'.");
        } else {
            console.error("FAILURE: Booking status is not 'cancelled'.");
        }

    } catch (err) {
        console.error("Verification Failed:", err.message);
    }
}

verifyCancellation();
