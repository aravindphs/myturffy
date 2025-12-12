import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { MapPin, Calendar, Clock } from 'lucide-react';
import Button from '../components/Button';

const OfflineBooking = () => {
    const [turfs, setTurfs] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchMyTurfs();
    }, []);

    const fetchMyTurfs = async () => {
        const user = JSON.parse(localStorage.getItem('user'));
        try {
            // Reusing the same fetch logic as OwnerDashboard
            const res = await fetch('http://localhost:5000/api/turfs');
            const data = await res.json();
            const myTurfs = data.filter(t => t.owner === user.id);
            setTurfs(myTurfs);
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
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-dark">Offline Booking</h1>
                    <p className="text-gray-500">Select a turf to block slots for offline customers</p>
                </div>

                {turfs.length === 0 ? (
                    <div className="text-center py-20 bg-white rounded-3xl shadow-sm border border-gray-100">
                        <p className="text-gray-500 mb-4">You haven't added any turfs yet.</p>
                        <Link to="/owner-dashboard">
                            <Button>Go to Dashboard</Button>
                        </Link>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {turfs.map(turf => (
                            <div key={turf._id} className="bg-white rounded-3xl overflow-hidden shadow-sm border border-gray-100 hover:shadow-md transition-all group">
                                <div className="h-48 overflow-hidden relative">
                                    <img
                                        src={turf.images[0] || 'https://via.placeholder.com/800x400'}
                                        alt={turf.name}
                                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                    />
                                    <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold text-dark shadow-sm">
                                        ₹{turf.pricePerHour}/hr
                                    </div>
                                </div>
                                <div className="p-6">
                                    <h3 className="text-xl font-bold text-dark mb-2">{turf.name}</h3>
                                    <div className="flex items-center text-gray-500 text-sm mb-4">
                                        <MapPin className="w-4 h-4 mr-1 text-primary" />
                                        {turf.location}
                                    </div>

                                    <div className="flex flex-wrap gap-2 mb-6">
                                        {(turf.sports || []).slice(0, 3).map(sport => (
                                            <span key={sport} className="px-2 py-1 bg-gray-50 text-gray-600 text-xs rounded-md border border-gray-100">
                                                {sport}
                                            </span>
                                        ))}
                                    </div>

                                    <Link to={`/turf/${turf._id}`}>
                                        <Button className="w-full py-3 rounded-xl shadow-lg shadow-green-100">
                                            Select & Book
                                        </Button>
                                    </Link>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default OfflineBooking;
