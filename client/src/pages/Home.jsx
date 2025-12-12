import React, { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import TurfCard from '../components/TurfCard';
import Button from '../components/Button';
import AnnouncementBanner from '../components/AnnouncementBanner';
import { Search, MapPin, Activity, Filter, X, Star } from 'lucide-react';
import { Link } from 'react-router-dom';

const Home = () => {
    const [turfs, setTurfs] = useState([]);
    const [loading, setLoading] = useState(true);
    // Filter States
    const [search, setSearch] = useState('');
    const [selectedSport, setSelectedSport] = useState('');
    const [selectedDate, setSelectedDate] = useState('');
    const [selectedTime, setSelectedTime] = useState('');
    const [priceRange, setPriceRange] = useState([0, 5000]);
    const [showFilters, setShowFilters] = useState(false);

    const [favorites, setFavorites] = useState([]);

    const fetchTurfs = () => {
        setLoading(true);
        const params = new URLSearchParams();
        if (search) params.append('search', search);
        if (selectedSport) params.append('sport', selectedSport);
        if (selectedDate) params.append('date', selectedDate);
        if (selectedTime) params.append('time', selectedTime);
        if (priceRange[1] < 5000) params.append('maxPrice', priceRange[1]); // Only send max if changes

        fetch(`http://localhost:5000/api/turfs?${params.toString()}`)
            .then(res => res.json())
            .then(data => {
                setTurfs(data);
                setLoading(false);
            })
            .catch(err => console.error(err));
    };

    // Fetch Favorites
    const fetchFavorites = () => {
        const token = localStorage.getItem('token');
        if (!token) return;

        fetch('http://localhost:5000/api/users/favorites', {
            headers: { 'x-auth-token': token }
        })
            .then(res => res.json())
            .then(data => setFavorites(data.map(f => f._id))) // Store IDs
            .catch(err => console.error(err));
    };

    useEffect(() => {
        fetchFavorites();
    }, []);

    const handleToggleFavorite = (turfId) => {
        const token = localStorage.getItem('token');
        if (!token) {
            alert("Please login to manage favorites");
            return;
        }

        fetch(`http://localhost:5000/api/users/favorites/${turfId}`, {
            method: 'POST',
            headers: { 'x-auth-token': token }
        })
            .then(res => res.json())
            .then(data => {
                if (data.type === 'added') {
                    setFavorites(prev => [...prev, turfId]);
                } else {
                    setFavorites(prev => prev.filter(id => id !== turfId));
                }
            })
            .catch(err => console.error(err));
    };


    // Debounce search
    useEffect(() => {
        const timer = setTimeout(() => {
            fetchTurfs();
        }, 500);
        return () => clearTimeout(timer);
    }, [search, selectedSport, priceRange, selectedDate, selectedTime]);

    const isFiltered = search || selectedSport || priceRange[1] < 5000 || selectedDate || selectedTime;

    return (
        <div className="min-h-screen bg-gray-50 font-sans relative">
            <Navbar />
            <AnnouncementBanner />

            {/* Immersive Search Header */}
            <div className="bg-dark pt-32 pb-12 px-6 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-2/3 h-full bg-gradient-to-l from-green-900/20 to-transparent pointer-events-none"></div>
                <div className="max-w-7xl mx-auto relative z-10">
                    <h1 className="text-4xl md:text-5xl font-extrabold text-white mb-8 text-center">Find Your Perfect <span className="text-primary">Turf</span></h1>

                    {/* Search & Filter Bar */}
                    <div className="bg-white p-4 rounded-2xl shadow-xl max-w-4xl mx-auto flex flex-col md:flex-row gap-4 items-center">
                        <div className="flex-1 flex items-center w-full bg-gray-50 rounded-xl px-4 py-3 border border-gray-100 focus-within:ring-2 focus-within:ring-primary/50 transition-all">
                            <Search className="w-5 h-5 text-gray-400 mr-3" />
                            <input
                                type="text"
                                placeholder="Search location, name..."
                                className="bg-transparent outline-none w-full text-dark font-medium placeholder-gray-400"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        </div>

                        <div className="flex gap-2 w-full md:w-auto">
                            <select
                                className="bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 font-medium text-gray-600 outline-none focus:ring-2 focus:ring-primary/50 cursor-pointer flex-1"
                                value={selectedSport}
                                onChange={(e) => setSelectedSport(e.target.value)}
                            >
                                <option value="">All Sports</option>
                                <option value="Football">Football</option>
                                <option value="Cricket">Cricket</option>
                                <option value="Badminton">Badminton</option>
                                <option value="Tennis">Tennis</option>
                            </select>

                            <button
                                onClick={() => setShowFilters(!showFilters)}
                                className={`p-3 rounded-xl border transition-colors ${showFilters ? 'bg-primary text-white border-primary' : 'bg-gray-50 border-gray-100 text-gray-600 hover:bg-gray-100'}`}
                            >
                                <Filter className="w-5 h-5" />
                            </button>
                        </div>
                    </div>

                    {/* Expanded Filters */}
                    {showFilters && (
                        <div className="max-w-4xl mx-auto mt-4 bg-white p-6 rounded-2xl shadow-xl animate-in fade-in slide-in-from-top-4 border border-gray-100">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                                <div>
                                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-wide mb-2">Check Availability</label>
                                    <div className="flex gap-4">
                                        <input
                                            type="date"
                                            className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 font-medium text-dark focus:ring-2 focus:ring-primary focus:border-transparent outline-none"
                                            value={selectedDate}
                                            min={new Date().toISOString().split('T')[0]}
                                            onChange={(e) => setSelectedDate(e.target.value)}
                                        />
                                        <select
                                            className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 font-medium text-dark focus:ring-2 focus:ring-primary focus:border-transparent outline-none"
                                            value={selectedTime}
                                            onChange={(e) => setSelectedTime(e.target.value)}
                                        >
                                            <option value="">Any Time</option>
                                            {Array.from({ length: 16 }, (_, i) => i + 6).map(hour => {
                                                const timeStr = `${hour.toString().padStart(2, '0')}:00`;
                                                return <option key={timeStr} value={timeStr}>{timeStr}</option>;
                                            })}
                                        </select>
                                    </div>
                                </div>
                                <div>
                                    <div className="flex justify-between items-center mb-2">
                                        <label className="block text-xs font-bold text-gray-400 uppercase tracking-wide">Price Range (Per Hour)</label>
                                        <button onClick={() => setPriceRange([0, 5000])} className="text-xs text-primary font-bold hover:underline">Reset Price</button>
                                    </div>
                                    <div className="flex items-center gap-4 mt-4">
                                        <span className="text-sm font-bold text-gray-500">₹0</span>
                                        <input
                                            type="range"
                                            min="0"
                                            max="5000"
                                            step="100"
                                            className="w-full accent-primary h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                                            value={priceRange[1]}
                                            onChange={(e) => setPriceRange([0, parseInt(e.target.value)])}
                                        />
                                        <span className="text-sm font-bold text-gray-500">₹{priceRange[1]}+</span>
                                    </div>
                                    <p className="text-right mt-1 font-bold text-dark text-sm">Max: ₹{priceRange[1]}</p>
                                </div>
                            </div>
                            <div className="flex justify-end pt-4 border-t border-gray-100">
                                <button
                                    onClick={() => { setSelectedDate(''); setSelectedTime(''); setPriceRange([0, 5000]); }}
                                    className="text-sm text-red-500 font-bold hover:bg-red-50 px-4 py-2 rounded-lg transition-colors"
                                >
                                    Clear Filters
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Suggested Sports Pills */}
            <div className="bg-white border-b border-gray-100 py-4 overflow-x-auto">
                <div className="max-w-7xl mx-auto px-6 flex gap-3">
                    {['Football', 'Cricket', 'Badminton', 'Tennis', 'Swimming'].map(sport => (
                        <button
                            key={sport}
                            onClick={() => setSelectedSport(selectedSport === sport ? '' : sport)}
                            className={`px-4 py-2 rounded-full text-sm font-bold whitespace-nowrap transition-all ${selectedSport === sport ? 'bg-black text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                        >
                            {sport}
                        </button>
                    ))}
                </div>
            </div>

            {/* Featured Section */}
            {!isFiltered && turfs.some(t => t.featured) && (
                <div className="max-w-7xl mx-auto px-6 pt-12">
                    <div className="flex items-center gap-2 mb-6">
                        <div className="bg-yellow-100 p-2 rounded-lg text-yellow-600">
                            <Star className="w-6 h-6 fill-current" />
                        </div>
                        <div>
                            <h2 className="text-2xl font-bold text-dark">Featured Venues</h2>
                            <p className="text-gray-500 text-sm">Handpicked top-rated turfs for you</p>
                        </div>
                    </div>
                    <div className="flex overflow-x-auto gap-6 pb-8 snap-x scrollbar-hide">
                        {turfs.filter(t => t.featured).slice(0, 3).map(turf => (
                            <div key={turf._id} className="min-w-[320px] md:min-w-[380px] snap-center">
                                <TurfCard
                                    turf={turf}
                                    isFavorite={favorites.includes(turf._id)}
                                    onToggleFavorite={handleToggleFavorite}
                                />
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Results Section */}
            <div className="max-w-7xl mx-auto px-6 py-12">
                <div className="flex justify-between items-end mb-8">
                    <h2 className="text-2xl font-bold text-dark">{loading ? 'Searching...' : `${turfs.filter(t => t.isVisible !== false).length} Venues Found`}</h2>
                </div>

                {loading ? (
                    <div className="flex justify-center p-20"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div></div>
                ) : turfs.filter(t => t.isVisible !== false).length === 0 ? (
                    <div className="text-center py-20">
                        <div className="bg-gray-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
                            <Search className="w-8 h-8 text-gray-400" />
                        </div>
                        <h3 className="text-xl font-bold text-dark mb-2">No venues found</h3>
                        <p className="text-gray-500">Try adjusting your filters or search criteria.</p>
                        <button onClick={() => { setSearch(''); setSelectedSport(''); setPriceRange([0, 5000]); setSelectedDate(''); setSelectedTime(''); }} className="mt-6 text-primary font-bold hover:underline">Clear all filters</button>
                    </div>
                ) : (
                    <div className="flex overflow-x-auto gap-6 pb-8 snap-x scrollbar-hide">
                        {turfs.filter(t => t.isVisible !== false).map(turf => (
                            <div key={turf._id} className="min-w-[320px] md:min-w-[380px] snap-center">
                                <TurfCard
                                    turf={turf}
                                    isFavorite={favorites.includes(turf._id)}
                                    onToggleFavorite={handleToggleFavorite}
                                />
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Floating Heart Button */}
            <Link to="/favorites" className="fixed bottom-8 right-8 bg-white text-green-600 shadow-2xl shadow-green-200 p-4 rounded-full hover:scale-110 transition-transform z-50 border border-gray-100">
                <Activity className="w-6 h-6 fill-green-600" />
            </Link>
        </div>
    );
};

export default Home;
