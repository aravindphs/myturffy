import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import Button from '../components/Button';
import LeafletMap from '../components/LeafletMap';
import ImageUpload from '../components/ImageUpload';
import { Plus, Trash2, Edit2, MapPin, DollarSign, Clock, Calendar, Check } from 'lucide-react';

const OwnerDashboard = () => {
    const [turfs, setTurfs] = useState([]);
    const [coupons, setCoupons] = useState([]);
    const [activeTab, setActiveTab] = useState('turfs'); // 'turfs' or 'coupons'
    const [loading, setLoading] = useState(true);
    const [showAddModal, setShowAddModal] = useState(false);
    const [showCouponModal, setShowCouponModal] = useState(false);

    // Form state
    const [newTurf, setNewTurf] = useState({
        name: '',
        location: '',
        pricePerHour: '',
        description: '',
        locationDetails: { lat: 20.5937, lng: 78.9629, address: '' },
        images: [],
        operatingHours: { open: '06:00', close: '23:00' },
        sports: [],
        amenities: [],
        specialPrices: [],
        venues: []
    });

    const SPORTS_OPTIONS = ['Cricket', 'Football', 'Badminton', 'Tennis', 'Hockey', 'Basketball'];
    const AMENITIES_OPTIONS = ['Parking', 'Water', 'Floodlights', 'Dressing Room', 'Showers', 'Cafe', 'First Aid'];

    const [stats, setStats] = useState({ earnings: 0, bookings: 0 });
    const [recentBookings, setRecentBookings] = useState([]);

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        const user = JSON.parse(localStorage.getItem('user'));
        const token = localStorage.getItem('token');
        try {
            // Fetch Turfs
            const turfRes = await fetch('http://localhost:5000/api/turfs');
            const turfData = await turfRes.json();
            const myTurfs = turfData.filter(t => t.owner === user.id);
            setTurfs(myTurfs);

            // Fetch Owner Bookings
            const bookingRes = await fetch('http://localhost:5000/api/bookings/owner-bookings', {
                headers: { 'x-auth-token': token }
            });
            const bookingData = await bookingRes.json();

            // Fetch Coupons
            const couponRes = await fetch('http://localhost:5000/api/coupons', {
                headers: { 'x-auth-token': token }
            });
            const couponData = await couponRes.json();
            setCoupons(Array.isArray(couponData) ? couponData : []);

            setRecentBookings(bookingData);

            // Calculate Stats
            const totalEarnings = bookingData.reduce((sum, b) => sum + (b.totalPrice || 0), 0);
            setStats({
                earnings: totalEarnings,
                bookings: bookingData.length
            });

            setLoading(false);
        } catch (err) {
            console.error(err);
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (!confirm("Are you sure you want to delete this turf?")) return;
        const token = localStorage.getItem('token');
        try {
            const res = await fetch(`http://localhost:5000/api/turfs/${id}`, {
                method: 'DELETE',
                headers: { 'x-auth-token': token }
            });
            if (res.ok) {
                setTurfs(turfs.filter(t => t._id !== id));
            } else {
                alert("Failed to delete");
            }
        } catch (err) {
            console.error(err);
        }
    };

    const [editingId, setEditingId] = useState(null);

    const handleEditClick = (turf) => {
        setNewTurf({
            name: turf.name,
            location: turf.location,
            pricePerHour: turf.pricePerHour,
            description: turf.description,
            locationDetails: turf.locationDetails || { lat: 20.5937, lng: 78.9629, address: '' },
            images: turf.images || [],
            operatingHours: turf.operatingHours || { open: '06:00', close: '23:00' },
            sports: turf.sports || [],
            amenities: turf.amenities || [],
            specialPrices: turf.specialPrices || [],
            venues: turf.venues || []
        });
        setEditingId(turf._id);
        setShowAddModal(true);
    };

    // Coupon Form State
    const [newCoupon, setNewCoupon] = useState({
        code: '',
        discountType: 'flat',
        discountValue: '',
        maxDiscount: '',
        expiryDate: ''
    });

    const handleCreateCoupon = async (e) => {
        e.preventDefault();
        const token = localStorage.getItem('token');

        // Prepare payload with strict types and nulls for empty strings
        const payload = {
            code: newCoupon.code,
            discountType: newCoupon.discountType,
            discountValue: Number(newCoupon.discountValue),
            maxDiscount: newCoupon.maxDiscount ? Number(newCoupon.maxDiscount) : null,
            expiryDate: newCoupon.expiryDate || null
        };

        try {
            const res = await fetch('http://localhost:5000/api/coupons', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'x-auth-token': token
                },
                body: JSON.stringify(payload)
            });

            const textHTML = await res.text(); // Get raw text first to handle non-JSON errors
            let data;
            try {
                data = JSON.parse(textHTML);
            } catch (jsonErr) {
                // If parsing fails, it's likely a 500 HTML error page
                throw new Error(res.ok ? "Server returned invalid JSON" : textHTML);
            }

            if (res.ok) {
                setCoupons([data, ...coupons]);
                setShowCouponModal(false);
                setNewCoupon({ code: '', discountType: 'flat', discountValue: '', maxDiscount: '', expiryDate: '' });
                alert("Coupon Created!");
            } else {
                alert(data.msg || "Error creating coupon");
            }
        } catch (err) {
            console.error(err);
            alert("An error occurred. Check input values.");
        }
    };

    const handleDeleteCoupon = async (id) => {
        if (!confirm("Delete this coupon?")) return;
        const token = localStorage.getItem('token');
        try {
            const res = await fetch(`http://localhost:5000/api/coupons/${id}`, {
                method: 'DELETE',
                headers: { 'x-auth-token': token }
            });
            if (res.ok) {
                setCoupons(coupons.filter(c => c._id !== id));
            } else {
                alert("Failed to delete");
            }
        } catch (err) {
            console.error(err);
        }
    };

    const handleAddTurf = async (e) => {
        e.preventDefault();
        const token = localStorage.getItem('token');

        const payload = {
            ...newTurf,
            pricePerHour: Number(newTurf.pricePerHour)
        };

        const url = editingId
            ? `http://localhost:5000/api/turfs/${editingId}`
            : 'http://localhost:5000/api/turfs';

        const method = editingId ? 'PUT' : 'POST';

        try {
            const res = await fetch(url, {
                method: method,
                headers: {
                    'Content-Type': 'application/json',
                    'x-auth-token': token
                },
                body: JSON.stringify(payload)
            });
            const data = await res.json();
            if (res.ok) {
                if (editingId) {
                    setTurfs(turfs.map(t => t._id === editingId ? data : t));
                } else {
                    setTurfs([...turfs, data]);
                }
                setShowAddModal(false);
                setEditingId(null);
                setNewTurf({
                    name: '',
                    location: '',
                    pricePerHour: '',
                    description: '',
                    locationDetails: { lat: 20.5937, lng: 78.9629, address: '' },
                    images: [],
                    operatingHours: { open: '06:00', close: '23:00' },
                    sports: [],
                    amenities: [],
                    specialPrices: [],
                    venues: []
                });
            } else {
                alert(data.msg || "Error saving turf");
            }
        } catch (err) {
            console.error(err);
        }
    };

    // Helper for toggling array items
    const toggleItem = (item, list, field) => {
        if (list.includes(item)) {
            setNewTurf({ ...newTurf, [field]: list.filter(i => i !== item) });
        } else {
            setNewTurf({ ...newTurf, [field]: [...list, item] });
        }
    };

    // Special Price Logic
    const addSpecialPrice = () => {
        setNewTurf({
            ...newTurf,
            specialPrices: [...newTurf.specialPrices, { days: [], timeSlots: [], startTime: '', endTime: '', price: '' }]
        });
    };

    const handleAddVenue = () => {
        setNewTurf({
            ...newTurf,
            venues: [...(newTurf.venues || []), { name: '', sports: [] }]
        });
    };

    const handleRemoveVenue = (index) => {
        const updatedVenues = newTurf.venues.filter((_, i) => i !== index);
        setNewTurf({ ...newTurf, venues: updatedVenues });
    };

    const handleVenueChange = (index, field, value) => {
        const updatedVenues = newTurf.venues.map((v, i) => {
            if (i !== index) return v;

            if (field === 'sports') {
                const currentSports = Array.isArray(v.sports) ? v.sports : [];
                const newSports = currentSports.includes(value)
                    ? currentSports.filter(s => s !== value)
                    : [...currentSports, value];
                return { ...v, sports: newSports };
            }

            return { ...v, [field]: value };
        });
        setNewTurf({ ...newTurf, venues: updatedVenues });
    };

    return (
        <div className="min-h-screen bg-gray-50 font-sans pb-20 pt-24">
            <Navbar />
            <div className="max-w-7xl mx-auto px-6">
                <div className="flex justify-between items-center mb-8">
                    <div>
                        <h1 className="text-3xl font-bold text-dark">Owner Dashboard</h1>
                        <p className="text-gray-500">Manage your sports venues</p>
                    </div>
                    <div className="flex gap-4">
                        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex items-center gap-4">
                            <div className="p-3 bg-green-100 text-green-600 rounded-lg">
                                <DollarSign className="w-6 h-6" />
                            </div>
                            <div>
                                <p className="text-sm text-gray-500">Total Earnings</p>
                                <p className="text-xl font-bold text-dark">₹{stats.earnings}</p>
                            </div>
                        </div>
                        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex items-center gap-4">
                            <div className="p-3 bg-blue-100 text-blue-600 rounded-lg">
                                <Calendar className="w-6 h-6" />
                            </div>
                            <div>
                                <p className="text-sm text-gray-500">Total Bookings</p>
                                <p className="text-xl font-bold text-dark">{stats.bookings}</p>
                            </div>
                        </div>
                        <Button onClick={() => setShowAddModal(true)} className="flex items-center shadow-lg shadow-green-200 h-14">
                            <Plus className="w-5 h-5 mr-2" /> Add New Turf
                        </Button>
                    </div>
                </div>

                {/* Tab Navigation */}
                <div className="flex space-x-4 mb-8 border-b border-gray-200">
                    <button
                        onClick={() => setActiveTab('turfs')}
                        className={`pb-2 px-4 font-bold text-lg transition-colors ${activeTab === 'turfs' ? 'text-primary border-b-2 border-primary' : 'text-gray-400 hover:text-dark'}`}
                    >
                        My Turfs
                    </button>
                    <button
                        onClick={() => setActiveTab('coupons')}
                        className={`pb-2 px-4 font-bold text-lg transition-colors ${activeTab === 'coupons' ? 'text-primary border-b-2 border-primary' : 'text-gray-400 hover:text-dark'}`}
                    >
                        Coupons & Offers
                    </button>
                </div>

                {activeTab === 'turfs' ? (
                    <>
                        {loading ? (
                            <div className="text-center py-12 text-gray-500">Loading your dashboard...</div>
                        ) : turfs.length === 0 ? (
                            <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-gray-300">
                                <h3 className="text-xl font-bold text-gray-400">No Turfs Listed Yet</h3>
                                <p className="text-gray-400 mb-4">Add your first turf to start getting bookings.</p>
                                <Button variant="outline" onClick={() => setShowAddModal(true)}>Add Turf</Button>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                                {turfs.map(turf => (
                                    <div key={turf._id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-xl transition-all group">
                                        <div className="h-48 overflow-hidden relative">
                                            <div className="absolute inset-0 bg-black/20 group-hover:bg-black/0 transition-all z-10"></div>
                                            <img src={turf.images[0] || 'https://via.placeholder.com/400'} alt={turf.name} className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-700" />
                                            <div className="absolute top-4 right-4 z-20 flex space-x-2">
                                                <button onClick={() => handleDelete(turf._id)} className="bg-white/90 p-2 rounded-full text-red-500 hover:bg-red-500 hover:text-white transition-all">
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                                <button onClick={() => handleEditClick(turf)} className="bg-white/90 p-2 rounded-full text-blue-500 hover:bg-blue-500 hover:text-white transition-all">
                                                    <Edit2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </div>
                                        <div className="p-6">
                                            <h3 className="text-xl font-bold text-dark mb-2">{turf.name}</h3>
                                            <div className="flex items-center text-gray-500 mb-4">
                                                <MapPin className="w-4 h-4 mr-1" />
                                                <span className="text-sm">{turf.location}</span>
                                            </div>
                                            <div className="flex justify-between items-center border-t border-gray-100 pt-4">
                                                <div className="flex items-center font-bold text-dark">
                                                    <DollarSign className="w-4 h-4 text-primary" />
                                                    {turf.pricePerHour}/hr
                                                </div>
                                                <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full font-bold">Active</span>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </>
                ) : (
                    /* Coupons Tab */
                    <>
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-2xl font-bold text-dark">Active Coupons</h2>
                            <Button onClick={() => setShowCouponModal(true)} className="flex items-center gap-2 rounded-xl">
                                <Plus className="w-5 h-5" /> Create Coupon
                            </Button>
                        </div>

                        {coupons.length === 0 ? (
                            <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-gray-300">
                                <p className="text-gray-400 mb-4">No active coupons.</p>
                                <Button onClick={() => setShowCouponModal(true)} variant="secondary">Create Your First Offer</Button>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {coupons.map(coupon => (
                                    <div key={coupon._id} className="bg-white p-6 rounded-2xl shadow-md border border-gray-100 flex justify-between items-center relative overflow-hidden">
                                        <div className="absolute left-0 top-0 h-full w-2 bg-gradient-to-b from-primary to-green-600"></div>
                                        <div>
                                            <p className="text-xs text-gray-400 font-bold uppercase tracking-wider mb-1">Promo Code</p>
                                            <h3 className="text-2xl font-black text-dark tracking-wide">{coupon.code}</h3>
                                            <p className="text-green-600 font-bold mt-1">
                                                {coupon.discountType === 'flat' ? `₹${coupon.discountValue} OFF` : `${coupon.discountValue}% OFF`}
                                            </p>
                                            {coupon.maxDiscount && <p className="text-xs text-gray-400">Max ₹{coupon.maxDiscount}</p>}
                                        </div>
                                        <button onClick={() => handleDeleteCoupon(coupon._id)} className="text-gray-300 hover:text-red-500 transition-colors">
                                            <Trash2 className="w-5 h-5" />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </>
                )}

            </div> {/* End of max-w-7xl */}

            {/* Add Turf Modal */}
            {
                showAddModal && (
                    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
                        <div className="bg-white rounded-3xl p-8 max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
                            <div className="flex justify-between items-center mb-6 border-b border-gray-100 pb-4">
                                <h2 className="text-2xl font-bold">{editingId ? 'Edit Turf' : 'Add New Turf'}</h2>
                                <button onClick={() => { setShowAddModal(false); setEditingId(null); }} className="text-gray-400 hover:text-dark">✕</button>
                            </div>

                            <form onSubmit={handleAddTurf} className="space-y-6">

                                {/* Basic Info */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-1">Turf Name</label>
                                        <input type="text" className="w-full border rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-primary" value={newTurf.name} onChange={e => setNewTurf({ ...newTurf, name: e.target.value })} required />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-1">Base Price / Hour (₹)</label>
                                        <input type="number" className="w-full border rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-primary" value={newTurf.pricePerHour} onChange={e => setNewTurf({ ...newTurf, pricePerHour: e.target.value })} required />
                                    </div>
                                </div>

                                {/* Location */}
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-1">Location Name</label>
                                    <input type="text" className="w-full border rounded-xl p-3 mb-2 focus:outline-none focus:ring-2 focus:ring-primary" value={newTurf.location} onChange={e => setNewTurf({ ...newTurf, location: e.target.value })} placeholder="e.g. Downtown Sports Complex" required />

                                    <label className="block text-sm font-bold text-gray-700 mb-1">Pin on Map</label>
                                    <LeafletMap
                                        lat={newTurf.locationDetails.lat}
                                        lng={newTurf.locationDetails.lng}
                                        setLocation={(pos) => setNewTurf({ ...newTurf, locationDetails: { ...newTurf.locationDetails, lat: pos.lat, lng: pos.lng } })}
                                    />
                                    <p className="text-xs text-gray-500 mt-1">Drag map or click to set exact location</p>
                                </div>

                                {/* Description */}
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-1">Description</label>
                                    <textarea className="w-full border rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-primary" rows="3" value={newTurf.description} onChange={e => setNewTurf({ ...newTurf, description: e.target.value })} required></textarea>
                                </div>

                                {/* Operating Hours */}
                                <div className="grid grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-1">Open Time</label>
                                        <input type="time" className="w-full border rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-primary" value={newTurf.operatingHours.open} onChange={e => setNewTurf({ ...newTurf, operatingHours: { ...newTurf.operatingHours, open: e.target.value } })} required />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-1">Close Time</label>
                                        <input type="time" className="w-full border rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-2 focus:ring-primary" value={newTurf.operatingHours.close} onChange={e => setNewTurf({ ...newTurf, operatingHours: { ...newTurf.operatingHours, close: e.target.value } })} required />
                                    </div>
                                </div>

                                {/* Sports Selection (Chips) */}
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-2">Sports Available</label>
                                    <div className="flex flex-wrap gap-2">
                                        {SPORTS_OPTIONS.map(sport => (
                                            <button
                                                key={sport}
                                                type="button"
                                                onClick={() => toggleItem(sport, newTurf.sports, 'sports')}
                                                className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${newTurf.sports.includes(sport)
                                                    ? 'bg-primary text-white shadow-md'
                                                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                                            >
                                                {sport}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Amenities Selection (Chips) */}
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-2">Amenities</label>
                                    <div className="flex flex-wrap gap-2">
                                        {AMENITIES_OPTIONS.map(amenity => (
                                            <button
                                                key={amenity}
                                                type="button"
                                                onClick={() => toggleItem(amenity, newTurf.amenities, 'amenities')}
                                                className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${newTurf.amenities.includes(amenity)
                                                    ? 'bg-primary text-white shadow-md'
                                                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                                            >
                                                {amenity}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Image Upload */}
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-2">Turf Images</label>
                                    <ImageUpload images={newTurf.images} setImages={(imgs) => setNewTurf({ ...newTurf, images: imgs })} />
                                </div>

                                {/* Dynamic Pricing (Editable) */}
                                <div className="bg-yellow-50 border border-yellow-200 p-4 rounded-xl">
                                    <div className="flex justify-between items-center mb-2">
                                        <h3 className="font-bold text-yellow-800 flex items-center"><Clock className="w-4 h-4 mr-2" /> Dynamic Pricing</h3>
                                        <button type="button" onClick={addSpecialPrice} className="text-xs bg-yellow-200 hover:bg-yellow-300 text-yellow-800 px-3 py-1 rounded-lg font-bold transition-colors">
                                            + Add Rule
                                        </button>
                                    </div>
                                    <p className="text-xs text-yellow-700 mb-4">Set different prices for specific days.</p>

                                    <div className="space-y-4">
                                        {newTurf.specialPrices.map((rule, idx) => (
                                            <div key={idx} className="bg-white p-4 rounded-lg border border-yellow-100 relative">
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        const newPrices = newTurf.specialPrices.filter((_, i) => i !== idx);
                                                        setNewTurf({ ...newTurf, specialPrices: newPrices });
                                                    }}
                                                    className="absolute top-2 right-2 text-red-400 hover:text-red-600"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>

                                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-3">
                                                    <div>
                                                        <label className="block text-xs font-bold text-gray-500 mb-1">Price (₹/hr)</label>
                                                        <input
                                                            type="number"
                                                            value={rule.price}
                                                            onChange={(e) => {
                                                                const newPrices = [...newTurf.specialPrices];
                                                                newPrices[idx].price = e.target.value;
                                                                setNewTurf({ ...newTurf, specialPrices: newPrices });
                                                            }}
                                                            className="w-full border rounded-lg p-2 text-sm"
                                                            placeholder="e.g. 1500"
                                                        />
                                                    </div>
                                                    <div>
                                                        <label className="block text-xs font-bold text-gray-500 mb-1">Start Time</label>
                                                        <input
                                                            type="time"
                                                            value={rule.startTime || ''}
                                                            onChange={(e) => {
                                                                const newPrices = [...newTurf.specialPrices];
                                                                newPrices[idx].startTime = e.target.value;
                                                                if (newPrices[idx].endTime) {
                                                                    newPrices[idx].timeSlots = [`${e.target.value}-${newPrices[idx].endTime}`];
                                                                }
                                                                setNewTurf({ ...newTurf, specialPrices: newPrices });
                                                            }}
                                                            className="w-full border rounded-lg p-2 text-sm"
                                                        />
                                                    </div>
                                                    <div>
                                                        <label className="block text-xs font-bold text-gray-500 mb-1">End Time</label>
                                                        <input
                                                            type="time"
                                                            value={rule.endTime || ''}
                                                            onChange={(e) => {
                                                                const newPrices = [...newTurf.specialPrices];
                                                                newPrices[idx].endTime = e.target.value;
                                                                if (newPrices[idx].startTime) {
                                                                    newPrices[idx].timeSlots = [`${newPrices[idx].startTime}-${e.target.value}`];
                                                                }
                                                                setNewTurf({ ...newTurf, specialPrices: newPrices });
                                                            }}
                                                            className="w-full border rounded-lg p-2 text-sm"
                                                        />
                                                    </div>
                                                </div>

                                                <div>
                                                    <label className="block text-xs font-bold text-gray-500 mb-1">Apply on Days</label>
                                                    <div className="flex flex-wrap gap-2">
                                                        {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(day => (
                                                            <button
                                                                key={day}
                                                                type="button"
                                                                onClick={() => {
                                                                    const newPrices = [...newTurf.specialPrices];
                                                                    const currentDays = newPrices[idx].days || [];
                                                                    if (currentDays.includes(day)) {
                                                                        newPrices[idx].days = currentDays.filter(d => d !== day);
                                                                    } else {
                                                                        newPrices[idx].days = [...currentDays, day];
                                                                    }
                                                                    setNewTurf({ ...newTurf, specialPrices: newPrices });
                                                                }}
                                                                className={`px-3 py-1 rounded-full text-xs font-bold border ${rule.days.includes(day)
                                                                    ? 'bg-yellow-400 text-yellow-900 border-yellow-400'
                                                                    : 'bg-white text-gray-400 border-gray-200'}`}
                                                            >
                                                                {day}
                                                            </button>
                                                        ))}
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                        {newTurf.specialPrices.length === 0 && <span className="text-xs text-gray-400 italic">No special pricing rules active.</span>}
                                    </div>
                                </div>

                                {/* Venues / Courts Section */}
                                <div className="mb-6">
                                    <label className="block text-gray-700 font-bold mb-2">Venues / Courts</label>
                                    <button
                                        type="button"
                                        onClick={handleAddVenue}
                                        className="text-sm bg-blue-50 text-blue-600 px-3 py-1 rounded-lg mb-2 hover:bg-blue-100"
                                    >
                                        + Add Venue
                                    </button>
                                    {newTurf.venues && newTurf.venues.map((venue, index) => (
                                        <div key={index} className="bg-gray-50 p-4 rounded-lg mb-2 border relative">
                                            <button
                                                type="button"
                                                onClick={() => handleRemoveVenue(index)}
                                                className="absolute top-2 right-2 text-red-500 hover:text-red-700 text-xs font-bold"
                                            >
                                                Remove
                                            </button>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                <div>
                                                    <input
                                                        type="text"
                                                        placeholder="Venue Name (e.g. Court A)"
                                                        className="w-full border rounded p-2 text-sm"
                                                        value={venue.name}
                                                        onChange={(e) => handleVenueChange(index, 'name', e.target.value)}
                                                        required
                                                    />
                                                </div>
                                                <div>
                                                    <label className="block text-xs font-bold text-gray-500 mb-2">Allowed Sports</label>
                                                    <div className="flex flex-wrap gap-2">
                                                        {SPORTS_OPTIONS.map(sport => (
                                                            <button
                                                                key={sport}
                                                                type="button"
                                                                onClick={() => handleVenueChange(index, 'sports', sport)}
                                                                className={`px-3 py-1 rounded-full text-xs font-medium border transition-all ${(venue.sports || []).includes(sport)
                                                                    || venue.sport === sport
                                                                    ? 'bg-blue-500 text-white border-blue-500 shadow-md'
                                                                    : 'bg-white text-gray-500 border-gray-200 hover:border-blue-300'
                                                                    }`}
                                                            >
                                                                {sport}
                                                            </button>
                                                        ))}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                <div className="pt-4 flex space-x-4">
                                    <Button type="submit" className="flex-1 py-3 text-lg rounded-xl shadow-lg shadow-green-200">{editingId ? 'Save Changes' : 'Create Turf'}</Button>
                                    <button type="button" onClick={() => { setShowAddModal(false); setEditingId(null); }} className="px-6 py-3 rounded-xl border border-gray-200 font-bold text-gray-500 hover:bg-gray-50">Cancel</button>
                                </div>
                            </form>
                        </div>
                    </div >
                )
            }

            {/* Add Coupon Modal */}
            {showCouponModal && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
                    <div className="bg-white rounded-3xl p-8 w-full max-w-md shadow-2xl animate-in zoom-in duration-200">
                        <h2 className="text-2xl font-bold mb-6">Create New Coupon</h2>
                        <form onSubmit={handleCreateCoupon} className="space-y-4">
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1">Coupon Code</label>
                                <input
                                    type="text"
                                    required
                                    placeholder="e.g. SUMMER50"
                                    className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 uppercase font-bold"
                                    value={newCoupon.code}
                                    onChange={e => setNewCoupon({ ...newCoupon, code: e.target.value.toUpperCase() })}
                                />
                            </div>
                            <div className="flex gap-4">
                                <div className="flex-1">
                                    <label className="block text-sm font-bold text-gray-700 mb-1">Type</label>
                                    <select
                                        className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3"
                                        value={newCoupon.discountType}
                                        onChange={e => setNewCoupon({ ...newCoupon, discountType: e.target.value })}
                                    >
                                        <option value="flat">Flat Amount (₹)</option>
                                        <option value="percentage">Percentage (%)</option>
                                    </select>
                                </div>
                                <div className="flex-1">
                                    <label className="block text-sm font-bold text-gray-700 mb-1">Value</label>
                                    <input
                                        type="number"
                                        required
                                        placeholder="50"
                                        className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3"
                                        value={newCoupon.discountValue}
                                        onChange={e => setNewCoupon({ ...newCoupon, discountValue: e.target.value })}
                                    />
                                </div>
                            </div>
                            {newCoupon.discountType === 'percentage' && (
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-1">Max Discount (₹)</label>
                                    <input
                                        type="number"
                                        placeholder="Optional limit"
                                        className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3"
                                        value={newCoupon.maxDiscount}
                                        onChange={e => setNewCoupon({ ...newCoupon, maxDiscount: e.target.value })}
                                    />
                                </div>
                            )}

                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1">Expiry Date (Optional)</label>
                                <input
                                    type="date"
                                    className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3"
                                    value={newCoupon.expiryDate}
                                    min={new Date().toISOString().split('T')[0]}
                                    onChange={e => setNewCoupon({ ...newCoupon, expiryDate: e.target.value })}
                                />
                            </div>

                            <div className="flex gap-4 mt-6">
                                <Button type="button" variant="secondary" className="flex-1" onClick={() => setShowCouponModal(false)}>Cancel</Button>
                                <Button type="submit" className="flex-1">Create Offer</Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default OwnerDashboard;
