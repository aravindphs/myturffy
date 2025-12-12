
import React, { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import { ArrowRight, Calendar, Clock, MapPin, DollarSign, CheckCircle, AlertCircle, Heart } from 'lucide-react';
import { Link } from 'react-router-dom';

const Bookings = () => {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('upcoming');

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) return;

        fetch('http://localhost:5000/api/bookings/my-bookings', {
            headers: { 'x-auth-token': token }
        })
            .then(res => res.json())
            .then(data => {
                // Ensure backend sends dates or sort manually here.
                // Sort both by createdAt descending (newest booking first)
                const sorted = data.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
                setBookings(sorted);
                setLoading(false);
            })
            .catch(err => console.error(err));
    }, []);

    const handleCancel = async (id) => {
        if (!confirm("Are you sure you want to cancel this booking?")) return;
        const token = localStorage.getItem('token');
        try {
            const res = await fetch(`http://localhost:5000/api/bookings/${id}/cancel`, {
                method: 'POST',
                headers: { 'x-auth-token': token }
            });
            if (res.ok) {
                setBookings(bookings.map(b => b._id === id ? { ...b, status: 'cancelled' } : b));
                alert("Booking cancelled successfully.");
            } else {
                const data = await res.json();
                alert(data.msg || "Failed to cancel booking.");
            }
        } catch (err) {
            console.error(err);
        }
    };

    // Filter Logic
    const isBookingInPast = (booking) => {
        if (!booking.date || !booking.slots || booking.slots.length === 0) return false;

        const bookingDate = new Date(booking.date);
        const today = new Date();

        // Reset time part for date comparison
        const bookingDateOnly = new Date(bookingDate).setHours(0, 0, 0, 0);
        const todayDateOnly = new Date(today).setHours(0, 0, 0, 0);

        if (bookingDateOnly < todayDateOnly) return true;
        if (bookingDateOnly > todayDateOnly) return false;

        // If today, check time slots
        // Assumes slot format "HH:MM - HH:MM" or just "HH:MM" start time
        // We take the LAST slot's end time to determine if booking is fully over
        const lastSlot = booking.slots[booking.slots.length - 1];
        let endTimeStr = lastSlot.split('-')[1]?.trim() || lastSlot; // "19:00" from "18:00 - 19:00"

        // Handle "06:00" (start time) -> assumes 1 hour duration if no range? 
        // Or if simple start time, just check if start time + 1hr is past? 
        // Simplest: check if start time of last slot is past current time? 
        // Better: check if END time is past. 
        if (!endTimeStr.includes(':')) return false; // Fallback

        const [hours, minutes] = endTimeStr.split(':').map(Number);

        const bookingEndTime = new Date(today);
        bookingEndTime.setHours(hours, minutes, 0, 0);

        return today > bookingEndTime;
    };

    const upcomingBookings = bookings.filter(b => {
        return !isBookingInPast(b) && b.status === 'confirmed';
    });

    const historyBookings = bookings.filter(b => {
        return isBookingInPast(b) || b.status === 'cancelled' || b.status === 'pending';
    });

    const displayedBookings = activeTab === 'upcoming' ? upcomingBookings : historyBookings;

    const getStatusStyles = (status, booking) => {
        if (status === 'cancelled') return 'bg-red-50 border-red-100 opacity-90';
        if (status === 'pending') return 'bg-yellow-50 border-yellow-100';
        if (isBookingInPast(booking)) return 'bg-green-50 border-green-100'; // Mild Green for Completed
        return 'bg-white border-gray-100';
    };

    return (
        <div className="min-h-screen bg-gray-50 font-sans">
            <Navbar />
            <div className="max-w-5xl mx-auto px-6 py-24">
                <div className="flex flex-col items-start mb-8 gap-4">
                    <div>
                        <div className="flex items-center gap-3 mb-1">
                            <Link to="/" className="p-2 bg-white rounded-full shadow-sm hover:shadow-md transition-all text-gray-600 hover:text-primary">
                                <ArrowRight className="w-5 h-5 rotate-180" />
                            </Link>
                            <h2 className="text-3xl font-bold text-dark">My Bookings</h2>
                        </div>
                        <p className="text-gray-500 mt-1 ml-11">Manage your upcoming and past games.</p>
                    </div>
                    <div className="ml-11">
                        <Link to="/explore" className="text-primary font-bold hover:underline flex items-center">
                            Book New Turf <ArrowRight className="w-4 h-4 ml-1" />
                        </Link>
                    </div>
                </div>

                <div className="flex space-x-1 bg-gray-200/50 p-1 rounded-xl mb-8 w-fit">
                    <button
                        onClick={() => setActiveTab('upcoming')}
                        className={`px-6 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === 'upcoming' ? 'bg-white text-primary shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                    >
                        Upcoming
                    </button>
                    <button
                        onClick={() => setActiveTab('history')}
                        className={`px-6 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === 'history' ? 'bg-white text-primary shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                    >
                        History
                    </button>
                </div>

                {loading ? (
                    <div className="flex justify-center p-10"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div></div>
                ) : displayedBookings.length === 0 ? (
                    <div className="bg-white rounded-2xl p-12 text-center shadow-sm border border-gray-100">
                        <div className="bg-gray-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                            <Calendar className="w-8 h-8 text-gray-400" />
                        </div>
                        <h3 className="text-xl font-bold text-dark mb-2">No {activeTab} Bookings</h3>
                        <p className="text-gray-500 mb-6 max-w-sm mx-auto">
                            {activeTab === 'upcoming' ? "You don't have any upcoming matches scheduled." : "No past booking history found."}
                        </p>
                        {activeTab === 'upcoming' && (
                            <Link to="/" className="inline-block bg-primary text-white px-6 py-3 rounded-xl font-bold hover:bg-green-600 transition shadow-lg shadow-green-200">
                                Find a Turf
                            </Link>
                        )}
                    </div>
                ) : (
                    <div className="space-y-6">
                        {displayedBookings.map(booking => {
                            if (!booking.turf) return null; // Skip invalid

                            const isPast = isBookingInPast(booking);
                            const cardStyles = getStatusStyles(booking.status, booking);

                            return (
                                <div key={booking._id} className={`p-6 rounded-2xl shadow-sm hover:shadow-md transition-all duration-300 flex flex-col md:flex-row gap-6 border group relative ${cardStyles}`}>
                                    <div className="w-full md:w-48 h-32 bg-gray-200 rounded-xl overflow-hidden shrink-0 relative">
                                        {booking.turf.images && booking.turf.images[0] && (
                                            <img src={booking.turf.images[0]} alt="Turf" className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-500" />
                                        )}
                                        <div className={`absolute top-2 left-2 px-2 py-0.5 rounded text-xs font-bold shadow-sm uppercase ${booking.status === 'cancelled' ? 'bg-red-100 text-red-700' :
                                            booking.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                                                isPast ? 'bg-green-100 text-green-700' : // Mild green badge for Completed
                                                    'bg-green-100 text-green-700'
                                            }`}>
                                            {isPast ? 'Completed' : booking.status}
                                        </div>
                                    </div>
                                    <div className="flex-1 flex flex-col justify-center">
                                        <div className="flex flex-col sm:flex-row justify-between items-start mb-2">
                                            <div className="mb-2 sm:mb-0">
                                                <div className="flex flex-wrap items-center gap-2 mb-1">
                                                    <h3 className={`text-xl font-bold transition-colors ${booking.status === 'cancelled' ? 'text-gray-600' : 'text-dark group-hover:text-primary'}`}>
                                                        {booking.turf.name}
                                                    </h3>
                                                    {/* Venue Name Badge */}
                                                    {booking.turf.venues && booking.venueId && (
                                                        <span className="bg-gray-100 text-gray-600 text-xs font-bold px-2 py-1 rounded-md border border-gray-200 uppercase tracking-wide">
                                                            {booking.turf.venues.find(v => v._id === booking.venueId)?.name || 'Court'}
                                                        </span>
                                                    )}
                                                </div>
                                                <div className="flex items-center text-gray-400 text-sm">
                                                    <MapPin className="w-4 h-4 mr-1 text-gray-300" />
                                                    {booking.turf.location}
                                                </div>
                                            </div>
                                            {booking.status === 'confirmed' && !isPast && (
                                                <button
                                                    onClick={() => handleCancel(booking._id)}
                                                    className="self-end sm:self-auto text-red-500 hover:text-red-700 font-bold text-sm border border-red-200 hover:bg-red-50 px-3 py-1 rounded-lg transition-colors"
                                                >
                                                    Cancel
                                                </button>
                                            )}
                                        </div>

                                        <div className={`flex flex-wrap gap-4 text-sm font-medium ${isPast || booking.status === 'cancelled' ? 'text-gray-500' : 'text-gray-600'}`}>
                                            <div className="flex items-center bg-white/50 px-3 py-1.5 rounded-lg border border-gray-100">
                                                <Calendar className={`w-4 h-4 mr-2 ${isPast || booking.status === 'cancelled' ? 'text-gray-400' : 'text-primary'}`} />
                                                {new Date(booking.date).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}
                                            </div>
                                            <div className="flex items-center bg-white/50 px-3 py-1.5 rounded-lg border border-gray-100">
                                                <Clock className={`w-4 h-4 mr-2 ${isPast || booking.status === 'cancelled' ? 'text-gray-400' : 'text-primary'}`} />
                                                {booking.slots && booking.slots.length > 0 ? booking.slots.join(', ') : 'No slots'}
                                            </div>
                                            <div className={`flex items-center px-3 py-1.5 rounded-lg border border-gray-100 ${booking.status === 'cancelled' ? 'bg-red-100/50 text-red-700' :
                                                isPast ? 'bg-green-100 text-green-700' : // Green price tag for Completed
                                                    'bg-green-50 text-green-700'
                                                }`}>
                                                {/* Replaced DollarSign with Rupee Symbol */}
                                                <span className="font-sans mr-1">₹</span>
                                                {booking.totalPrice}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
            {/* Floating Heart Button */}
            <Link to="/favorites" className="fixed bottom-8 right-8 bg-white text-green-600 shadow-2xl shadow-green-200 p-4 rounded-full hover:scale-110 transition-transform z-50 border border-gray-100">
                <Heart className="w-6 h-6 fill-green-600" />
            </Link>
        </div>
    );
};

export default Bookings;
