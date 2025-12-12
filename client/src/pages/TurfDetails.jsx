import React, { useEffect, useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useParams, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Button from '../components/Button';
import LeafletMap from '../components/LeafletMap';
import { MapPin, Star, Calendar, Clock, CheckCircle, Share2, Heart, ArrowLeft, Percent, ArrowRight } from 'lucide-react';
import ReviewList from '../components/ReviewList';
import ReviewForm from '../components/ReviewForm';
import PaymentModal from '../components/PaymentModal';

const TurfDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useContext(AuthContext);
    const [turf, setTurf] = useState(null);
    const [loading, setLoading] = useState(true);
    const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
    const [selectedSlot, setSelectedSlot] = useState('');
    const [selectedVenue, setSelectedVenue] = useState(null);
    const [bookedSlots, setBookedSlots] = useState([]);
    const [reviews, setReviews] = useState([]);

    const [selectedSlots, setSelectedSlots] = useState([]);
    const [totalPrice, setTotalPrice] = useState(0);
    const [showPaymentModal, setShowPaymentModal] = useState(false);
    const [couponCode, setCouponCode] = useState('');
    const [discount, setDiscount] = useState(0);
    const [couponApplied, setCouponApplied] = useState(false);
    const [isFavorite, setIsFavorite] = useState(false);
    const [showCouponInput, setShowCouponInput] = useState(false);
    const CONVENIENCE_FEE = 17;

    const timeSlots = ["06:00 - 07:00", "07:00 - 08:00", "18:00 - 19:00", "19:00 - 20:00", "20:00 - 21:00"];

    useEffect(() => {
        const fetchTurfAndReviews = async () => {
            try {
                // Fetch Turf
                const turfRes = await fetch(`http://localhost:5000/api/turfs/${id}`);
                const turfData = await turfRes.json();
                setTurf(turfData);
                if (turfData.venues && turfData.venues.length > 0) {
                    setSelectedVenue(turfData.venues[0]);
                }
                setLoading(false);

                // Fetch Reviews
                const reviewsRes = await fetch(`http://localhost:5000/api/reviews/${id}`);
                const reviewsData = await reviewsRes.json();
                setReviews(reviewsData);

            } catch (err) {
                console.error(err);
            }
        };

        const checkFavoriteStatus = async () => {
            const token = localStorage.getItem('token');
            if (!token) return;
            try {
                const res = await fetch('http://localhost:5000/api/users/favorites', {
                    headers: { 'x-auth-token': token }
                });
                const favorites = await res.json();
                const isFav = favorites.find(f => f._id === id);
                setIsFavorite(!!isFav);
            } catch (err) {
                console.error(err);
            }
        };

        fetchTurfAndReviews();
        checkFavoriteStatus();
    }, [id]);

    const handleToggleFavorite = async () => {
        const token = localStorage.getItem('token');
        if (!token) {
            alert("Please login to manage favorites");
            return;
        }

        try {
            const res = await fetch(`http://localhost:5000/api/users/favorites/${id}`, {
                method: 'POST',
                headers: { 'x-auth-token': token }
            });
            const data = await res.json();
            if (data.type === 'added') setIsFavorite(true);
            else setIsFavorite(false);
        } catch (err) {
            console.error(err);
        }
    };

    useEffect(() => {
        if (selectedDate && id && turf) {
            if (turf.venues && turf.venues.length > 0 && !selectedVenue) return;

            const venueQuery = selectedVenue ? `&venueId=${selectedVenue._id}` : '';
            fetch(`http://localhost:5000/api/bookings/check-availability?turfId=${id}&date=${selectedDate}${venueQuery}`)
                .then(res => {
                    if (!res.ok) throw new Error("Failed to fetch slots");
                    return res.json();
                })
                .then(data => setBookedSlots(Array.isArray(data) ? data : []))
                .catch(err => {
                    console.error("Error fetching slots", err);
                    setBookedSlots([]);
                });
        } else {
            setBookedSlots([]);
        }
        setSelectedSlot('');
    }, [selectedDate, id, selectedVenue, turf]);

    const calculateTotal = () => {
        if (!selectedSlot || !turf) return 0;

        const dayName = new Date(selectedDate).toLocaleDateString('en-US', { weekday: 'short' });

        const rule = turf.specialPrices?.find(r => {
            if (!r.days.includes(dayName)) return false;
            const hasTime = r.startTime && r.endTime && r.startTime !== '' && r.endTime !== '';

            if (hasTime) {
                const slotStart = parseInt(selectedSlot.split(':')[0]);
                const ruleStart = parseInt(r.startTime.split(':')[0]);
                const ruleEnd = parseInt(r.endTime.split(':')[0]);
                return slotStart >= ruleStart && slotStart < ruleEnd;
            }
            const hasPartialTime = r.startTime || r.endTime;
            if (hasPartialTime) return false;
            return true;
        });

        return rule ? Number(rule.price) : Number(turf.pricePerHour);
    };

    const finalPrice = calculateTotal() + CONVENIENCE_FEE - discount;

    const handleApplyCoupon = async () => {
        if (!couponCode) return alert("Enter a coupon code");
        const token = localStorage.getItem('token');
        if (!token) return alert("Please login first");

        try {
            const res = await fetch('http://localhost:5000/api/coupons/apply', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'x-auth-token': token
                },
                body: JSON.stringify({ code: couponCode, originalPrice: calculateTotal() })
            });
            const data = await res.json();
            if (res.ok) {
                setDiscount(data.discount);
                setCouponApplied(true);
                alert(`Coupon Applied! You saved ₹${data.discount}`);
            } else {
                setDiscount(0);
                setCouponApplied(false);
                alert(data.msg);
            }
        } catch (err) {
            console.error(err);
            alert("Error applying coupon");
        }
    };

    const handleBookClick = () => {
        const token = localStorage.getItem('token');
        if (!token) {
            alert("Please login to book a turf");
            navigate('/login');
            return;
        }
        if (!selectedDate || !selectedSlot) return alert("Please select date and slot");

        const isOwner = user && turf.owner === user.id;

        if (isOwner) {
            processBooking(null);
        } else {
            setShowPaymentModal(true);
        }
    };

    const processBooking = async (paymentId) => {
        const token = localStorage.getItem('token');
        const totalPrice = calculateTotal();
        const isOwner = user && turf.owner === user.id;

        try {
            const res = await fetch('http://localhost:5000/api/bookings', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'x-auth-token': token
                },
                body: JSON.stringify({
                    turfId: id,
                    venueId: selectedVenue ? selectedVenue._id : null,
                    date: selectedDate,
                    slots: [selectedSlot],
                    totalPrice: isOwner ? 0 : totalPrice,
                    paymentId: paymentId
                })
            });

            const data = await res.json();
            if (res.ok) {
                navigate(isOwner ? '/offline-booking' : '/bookings');
            } else {
                alert(data.msg || "Booking Failed");
            }
        } catch (err) {
            console.error(err);
            alert("Error booking turf");
        }
        setShowPaymentModal(false);
    };

    // Helper functions for UI
    const handleShare = async () => {
        if (navigator.share) {
            try {
                await navigator.share({
                    title: turf.name,
                    text: `Check out ${turf.name} on SportsTurfPro!`,
                    url: window.location.href,
                });
            } catch (err) {
                console.log('Error sharing:', err);
            }
        } else {
            navigator.clipboard.writeText(window.location.href);
            alert("Link copied to clipboard!");
        }
    };

    const scrollToBooking = () => {
        document.getElementById('booking-section').scrollIntoView({ behavior: 'smooth' });
    };

    if (loading) return <div className="flex justify-center items-center h-screen"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div></div>;
    if (!turf) return <div className="flex justify-center items-center h-screen">Turf not found</div>;

    return (
        <div className="min-h-screen bg-gray-50 font-sans pb-24 md:pb-20 relative">
            <Navbar />

            {/* Immersive Hero Header */}
            <div className="h-[500px] w-full relative">
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent z-10"></div>
                <img
                    src={turf.images[0] || 'https://via.placeholder.com/1200x400'}
                    alt={turf.name}
                    className="w-full h-full object-cover"
                />

                {/* Back Button */}
                <button
                    onClick={() => navigate(-1)}
                    className="absolute top-24 left-6 z-50 bg-white/20 backdrop-blur-md p-2 rounded-full text-white hover:bg-white/30 transition-all border border-white/10"
                >
                    <ArrowLeft className="w-6 h-6" />
                </button>

                <div className="absolute inset-0 z-20 flex flex-col justify-end pb-12">
                    <div className="max-w-7xl mx-auto w-full px-6 flex justify-between items-end">
                        <div className="text-white">
                            {/* ... existing header content ... */}
                            <div className="flex items-center space-x-2 mb-4">
                                {turf.verified && (
                                    <span className="bg-blue-500 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider flex items-center gap-1">
                                        <CheckCircle className="w-3 h-3" /> Verified
                                    </span>
                                )}
                                <div className="flex items-center bg-white/20 backdrop-blur px-2 py-1 rounded-lg">
                                    <Star className="w-4 h-4 text-yellow-400 fill-current" />
                                    <span className="ml-1 text-sm font-bold">
                                        {reviews.length > 0 ? (reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1) : (turf.rating || 'New')}
                                    </span>
                                </div>
                            </div>
                            <h1 className="text-3xl md:text-5xl font-bold mb-3 tracking-tight">{turf.name}</h1>
                            <div className="flex items-center text-lg text-gray-200 font-medium">
                                <MapPin className="w-5 h-5 mr-2" />
                                {turf.location}
                            </div>
                        </div>
                        <div className="flex space-x-4 relative z-30">
                            <button onClick={handleShare} className="bg-white/10 backdrop-blur hover:bg-white/20 p-3 rounded-full text-white transition-all">
                                <Share2 className="w-6 h-6" />
                            </button>
                            <button
                                onClick={handleToggleFavorite}
                                className="bg-white/10 backdrop-blur hover:bg-white/20 p-3 rounded-full text-white transition-all"
                            >
                                <Heart className={`w-6 h-6 ${isFavorite ? 'text-green-600 fill-green-600' : 'text-white'}`} />
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-6 py-12 grid grid-cols-1 lg:grid-cols-3 gap-12 -mt-20 relative z-30">

                {/* Left Col: Details */}
                <div className="lg:col-span-2 space-y-8">
                    {/* ... existing details content ... */}
                    <div className="bg-white p-8 rounded-3xl shadow-xl shadow-gray-200 border border-gray-100">
                        <h2 className="text-2xl font-bold mb-6 text-dark border-b border-gray-100 pb-4">About Venue</h2>
                        <p className="text-gray-600 leading-relaxed text-lg mb-8">{turf.description}</p>

                        <div className="mb-8">
                            <h3 className="text-xl font-bold mb-4 flex items-center">
                                <MapPin className="w-5 h-5 mr-2 text-primary" />
                                Location
                            </h3>
                            <p className="text-gray-600 mb-4">{turf.location}</p>
                            {turf.locationDetails && turf.locationDetails.lat && (
                                <LeafletMap
                                    lat={turf.locationDetails.lat}
                                    lng={turf.locationDetails.lng}
                                    readonly={true}
                                />
                            )}
                        </div>

                        <h3 className="text-xl font-bold mt-8 mb-4">Amenities</h3>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                            {turf.amenities.map(am => (
                                <div key={am} className="flex items-center bg-gray-50 hover:bg-green-50 px-4 py-3 rounded-xl text-gray-700 transition-colors cursor-default border border-gray-100">
                                    <CheckCircle className="w-5 h-5 mr-3 text-primary shrink-0" />
                                    <span className="font-medium">{am}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="bg-white p-8 rounded-3xl shadow-xl shadow-gray-200 border border-gray-100">
                        <h2 className="text-2xl font-bold mb-6 text-dark">Reviews</h2>
                        {/* ... existing reviews content ... */}
                        <div className="flex items-center mb-8 bg-gray-50 p-6 rounded-2xl">
                            <div className="text-center mr-8 border-r border-gray-200 pr-8">
                                <span className="text-5xl font-bold text-dark block mb-2">{reviews.length > 0 ? (reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1) : 'New'}</span>
                                <div className="flex justify-center">
                                    <Star className="w-4 h-4 text-yellow-400 fill-current" />
                                </div>
                                <span className="text-xs text-gray-400 mt-2 block">{reviews.length} reviews</span>
                            </div>
                            <div className="flex-1">
                                <p className="text-gray-500 italic">"Join the community and share your experience!"</p>
                            </div>
                        </div>

                        {user && <ReviewForm turfId={id} onReviewAdded={(newReview) => setReviews([newReview, ...reviews])} />}
                        <ReviewList reviews={reviews} />
                    </div>
                </div>

                {/* Right Col: Booking Card */}
                <div id="booking-section">
                    <div className="bg-white p-8 rounded-3xl shadow-2xl shadow-gray-300 border border-gray-100 sticky top-24">
                        {/* ... existing booking card content ... */}
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-xl font-bold text-dark">Book a Slot</h2>
                            <div className="text-right">
                                <span className="text-dark font-bold text-2xl block">
                                    {selectedSlot ? `₹${calculateTotal()}` : `₹${turf.pricePerHour}`}
                                </span>
                                <span className="text-gray-400 text-xs font-bold uppercase">per hour</span>
                            </div>
                        </div>

                        <div className="mb-6">
                            {turf.venues && turf.venues.length > 0 && (
                                <div className="mb-6">
                                    <label className="block text-gray-400 text-xs font-bold uppercase tracking-wider mb-2">Select Court / Venue</label>
                                    <div className="flex flex-wrap gap-2">
                                        {turf.venues.map(venue => (
                                            <button
                                                key={venue._id}
                                                onClick={() => {
                                                    setSelectedVenue(venue);
                                                    setSelectedSlot('');
                                                }}
                                                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${selectedVenue?._id === venue._id
                                                    ? 'bg-primary text-white shadow-md'
                                                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                                    }`}
                                            >
                                                {venue.name} <span className="text-xs opacity-75">
                                                    ({venue.sports && venue.sports.length > 0 ? venue.sports.join(', ') : venue.sport})
                                                </span>
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}

                            <label className="block text-gray-400 text-xs font-bold uppercase tracking-wider mb-2">Select Date</label>
                            <div className="relative">
                                <Calendar className="absolute left-4 top-3.5 text-primary w-5 h-5 pointer-events-none" />
                                <input
                                    type="date"
                                    className="w-full bg-gray-50 border border-gray-200 rounded-xl pl-12 p-3 font-medium text-dark focus:ring-2 focus:ring-primary focus:border-transparent focus:outline-none transition-all cursor-pointer"
                                    value={selectedDate}
                                    min={new Date().toISOString().split('T')[0]}
                                    onChange={(e) => setSelectedDate(e.target.value)}
                                />
                            </div>
                        </div>

                        <div className="mb-8">
                            <label className="block text-gray-400 text-xs font-bold uppercase tracking-wider mb-2">Select Time</label>
                            <div className="grid grid-cols-2 gap-3">
                                {timeSlots.map(slot => {
                                    const isBooked = bookedSlots.includes(slot);
                                    return (
                                        <button
                                            key={slot}
                                            onClick={() => !isBooked && setSelectedSlot(slot)}
                                            disabled={isBooked}
                                            className={`text-sm py-2.5 rounded-lg font-medium border transition-all duration-200 
                                            ${isBooked
                                                    ? 'bg-gray-100 text-gray-400 border-gray-100 cursor-not-allowed decoration-slice line-through'
                                                    : selectedSlot === slot
                                                        ? 'bg-primary text-white border-primary shadow-lg shadow-green-200 scale-105'
                                                        : 'bg-white border-gray-200 hover:border-primary text-gray-600 hover:text-primary'
                                                }`}
                                        >
                                            {slot} {isBooked && '(Full)'}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Coupon Section */}
                        {!user || turf.owner !== user.id ? (
                            <div className="mb-6 pt-4 border-t border-gray-100">
                                {!showCouponInput ? (
                                    <button
                                        onClick={() => setShowCouponInput(true)}
                                        className="w-full flex items-center justify-between p-3 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors group"
                                    >
                                        <div className="flex items-center gap-3">
                                            <Percent className="w-5 h-5 text-yellow-500 fill-current" />
                                            <span className="font-bold text-dark group-hover:text-primary transition-colors">Apply Offers</span>
                                        </div>
                                        <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-primary transition-colors" />
                                    </button>
                                ) : (
                                    <div className="animate-in slide-in-from-top-2 duration-300 ease-out">
                                        <label className="block text-gray-400 text-xs font-bold uppercase tracking-wider mb-2">Apply Coupon</label>
                                        <div className="flex gap-2">
                                            <input
                                                type="text"
                                                placeholder="Promo Code"
                                                className="flex-1 bg-gray-50 border border-gray-200 rounded-xl p-3 font-medium text-dark focus:ring-2 focus:ring-primary focus:outline-none uppercase"
                                                value={couponCode}
                                                onChange={(e) => setCouponCode(e.target.value)}
                                                disabled={couponApplied || !selectedSlot}
                                            />
                                            <Button
                                                className="px-6 rounded-xl text-sm"
                                                onClick={handleApplyCoupon}
                                                disabled={couponApplied || !selectedSlot}
                                            >
                                                {couponApplied ? 'Applied' : 'Apply'}
                                            </Button>
                                        </div>
                                    </div>
                                )}
                                {discount > 0 && (
                                    <p className="text-green-600 text-sm font-bold mt-2 flex items-center">
                                        <CheckCircle className="w-4 h-4 mr-1" /> ₹{discount} saved!
                                    </p>
                                )}
                            </div>
                        ) : null}

                        {/* Price Breakdown */}
                        <div className="mb-6 space-y-2">
                            <div className="flex justify-between items-center text-sm">
                                <span className="text-gray-500 font-medium">Turf Price</span>
                                <span className="text-dark font-bold">₹{calculateTotal()}</span>
                            </div>
                            <div className="flex justify-between items-center text-sm opacity-60">
                                <span className="text-gray-500 font-medium">Convenience Fee</span>
                                <span className="text-dark font-bold">₹{CONVENIENCE_FEE}</span>
                            </div>
                            {discount > 0 && (
                                <div className="flex justify-between items-center text-sm text-green-600">
                                    <span className="font-medium">Discount</span>
                                    <span className="font-bold">-₹{discount}</span>
                                </div>
                            )}
                            <div className="border-t border-dashed border-gray-200 my-2 pt-2">
                                <div className="flex justify-between items-center">
                                    <span className="text-lg font-bold text-gray-700">Total Amount</span>
                                    <span className="text-2xl font-bold text-primary">₹{finalPrice}</span>
                                </div>
                            </div>
                        </div>

                        <Button
                            className={`w-full py-4 text-lg rounded-2xl shadow-xl shadow-green-200 ${selectedSlot ? 'hover:scale-[1.02] transition-transform' : 'opacity-70 cursor-not-allowed'}`}
                            onClick={handleBookClick}
                            disabled={!selectedSlot}
                        >
                            {user && turf.owner === user.id ? 'Block Slot (Offline Booking)' : 'Pay & Book'}
                        </Button>

                        <p className="text-center text-xs text-gray-400 mt-4">
                            You won't be charged yet
                        </p>
                    </div>
                </div>

            </div>

            {/* Mobile Sticky Action Bar */}
            <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4 md:hidden z-50 flex gap-4 shadow-[0_-5px_15px_rgba(0,0,0,0.05)]">
                <button
                    onClick={handleToggleFavorite}
                    className="flex-1 py-3 px-4 rounded-xl border border-gray-200 font-bold text-gray-700 flex items-center justify-center gap-2 hover:bg-gray-50 transition-colors"
                >
                    <Heart className={`w-5 h-5 ${isFavorite ? 'text-green-600 fill-green-600' : 'text-gray-400'}`} />
                    {isFavorite ? 'Remove Favorite' : 'Add to Favorite'}
                </button>
                <button
                    onClick={scrollToBooking}
                    className="flex-1 py-3 px-4 rounded-xl bg-primary text-white font-bold shadow-lg shadow-green-200 hover:bg-green-700 transition-colors"
                >
                    Book Now
                </button>
            </div>

            {/* Payment Modal */}
            {showPaymentModal && (
                <PaymentModal
                    amount={finalPrice}
                    onClose={() => setShowPaymentModal(false)}
                    onPaymentSuccess={processBooking}
                />
            )}
        </div>
    );
};

export default TurfDetails;
