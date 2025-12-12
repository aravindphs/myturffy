import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import { Calendar, Clock } from 'lucide-react';

const VenueBookings = () => {
    const [bookings, setBookings] = useState([]);
    const [turfs, setTurfs] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        const user = JSON.parse(localStorage.getItem('user'));
        const token = localStorage.getItem('token');
        try {
            // Fetch Turfs for mapping venue names
            const turfRes = await fetch('http://localhost:5000/api/turfs');
            const turfData = await turfRes.json();
            const myTurfs = turfData.filter(t => t.owner === user.id);
            setTurfs(myTurfs);

            // Fetch Owner Bookings
            const bookingRes = await fetch('http://localhost:5000/api/bookings/owner-bookings', {
                headers: { 'x-auth-token': token }
            });
            const bookingData = await bookingRes.json();
            setBookings(bookingData);
            setLoading(false);
        } catch (err) {
            console.error(err);
            setLoading(false);
        }
    };

    if (loading) return <div className="flex justify-center items-center h-screen"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div></div>;

    return (
        <div className="min-h-screen bg-gray-50 font-sans pb-20 pt-24">
            <Navbar />
            <div className="max-w-7xl mx-auto px-6">
                <div className="flex justify-between items-center mb-8">
                    <div>
                        <h1 className="text-3xl font-bold text-dark">Venue Bookings</h1>
                        <p className="text-gray-500">Track all bookings across your turfs</p>
                    </div>

                    {/* Stats Cards */}
                    <div className="flex gap-4">
                        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex items-center gap-4">
                            <div className="p-3 bg-green-100 text-green-600 rounded-lg">
                                {/* Dollar icon SVG */}
                                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6"><line x1="12" y1="1" x2="12" y2="23"></line><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path></svg>
                            </div>
                            <div>
                                <p className="text-sm text-gray-500">Total Earnings</p>
                                <p className="text-xl font-bold text-dark">₹{bookings.reduce((sum, b) => sum + (b.totalPrice || 0), 0)}</p>
                            </div>
                        </div>
                        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex items-center gap-4">
                            <div className="p-3 bg-blue-100 text-blue-600 rounded-lg">
                                {/* Calendar icon SVG */}
                                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
                            </div>
                            <div>
                                <p className="text-sm text-gray-500">Total Bookings</p>
                                <p className="text-xl font-bold text-dark">{bookings.length}</p>
                            </div>
                        </div>
                    </div>
                </div>

                {bookings.length > 0 ? (
                    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead className="bg-gray-50 border-b border-gray-100">
                                    <tr>
                                        <th className="p-4 text-sm font-semibold text-gray-600">Player</th>
                                        <th className="p-4 text-sm font-semibold text-gray-600">Turf / Venue</th>
                                        <th className="p-4 text-sm font-semibold text-gray-600">Date & Slot</th>
                                        <th className="p-4 text-sm font-semibold text-gray-600">Amount</th>
                                        <th className="p-4 text-sm font-semibold text-gray-600">Status</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-50">
                                    {bookings.map(booking => (
                                        <tr key={booking._id} className="hover:bg-gray-50/50 transition-colors">
                                            <td className="p-4">
                                                <p className="font-medium text-dark">{booking.user ? booking.user.name : 'Unknown (Offline)'}</p>
                                                <p className="text-xs text-gray-500">{booking.user ? booking.user.email : '-'}</p>
                                            </td>
                                            <td className="p-4">
                                                <p className="text-sm text-gray-800">{booking.turf?.name || 'Deleted Turf'}</p>
                                                <p className="text-xs text-gray-500">
                                                    {
                                                        (() => {
                                                            const t = turfs.find(t => t._id === booking.turf?._id);
                                                            const v = t?.venues?.find(v => v._id === booking.venueId);
                                                            return v ? v.name : 'Main Court';
                                                        })()
                                                    }
                                                </p>
                                            </td>
                                            <td className="p-4">
                                                <div className="flex items-center gap-2 text-sm text-gray-600">
                                                    <Calendar className="w-3 h-3" /> {booking.date}
                                                </div>
                                                <div className="flex items-center gap-2 text-xs text-gray-400 mt-1">
                                                    <Clock className="w-3 h-3" /> {booking.slots.join(', ')}
                                                </div>
                                            </td>
                                            <td className="p-4 font-medium text-dark">
                                                ₹{booking.totalPrice}
                                            </td>
                                            <td className="p-4">
                                                <span className={`px-2 py-1 rounded-full text-xs font-medium ${booking.status === 'confirmed' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                                                    }`}>
                                                    {booking.status}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                ) : (
                    <div className="text-center py-20 bg-white rounded-3xl shadow-sm border border-gray-100">
                        <p className="text-gray-500">No bookings found.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default VenueBookings;
