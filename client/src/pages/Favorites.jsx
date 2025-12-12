import React, { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import TurfCard from '../components/TurfCard';
import { Heart, Search, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const Favorites = () => {
    const [favorites, setFavorites] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) return;

        fetch('http://localhost:5000/api/users/favorites', {
            headers: { 'x-auth-token': token }
        })
            .then(res => res.json())
            .then(data => {
                setFavorites(data);
                setLoading(false);
            })
            .catch(err => console.error(err));
    }, []);

    const handleToggleFavorite = (id) => {
        const token = localStorage.getItem('token');
        fetch(`http://localhost:5000/api/users/favorites/${id}`, {
            method: 'POST',
            headers: { 'x-auth-token': token }
        })
            .then(res => res.json())
            .then(() => {
                // If removed, filter out from list
                setFavorites(prev => prev.filter(f => f._id !== id));
            })
            .catch(err => console.error(err));
    };

    return (
        <div className="min-h-screen bg-gray-50 font-sans">
            <Navbar />
            <div className="max-w-7xl mx-auto px-6 py-24">
                <div className="flex flex-col md:flex-row justify-between items-end mb-8 gap-4">
                    <div>
                        <h2 className="text-3xl font-bold text-dark flex items-center">
                            <Heart className="w-8 h-8 text-red-500 fill-current mr-3" />
                            My Favorites
                        </h2>
                        <p className="text-gray-500 mt-1">Your personal collection of top-tier turfs.</p>
                    </div>
                    <Link to="/explore" className="text-primary font-bold hover:underline flex items-center">
                        Explore More <ArrowRight className="w-4 h-4 ml-1" />
                    </Link>
                </div>

                {loading ? (
                    <div className="flex justify-center p-20"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div></div>
                ) : favorites.length === 0 ? (
                    <div className="text-center py-20 bg-white rounded-2xl shadow-sm border border-gray-100">
                        <div className="bg-red-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
                            <Heart className="w-8 h-8 text-red-400" />
                        </div>
                        <h3 className="text-xl font-bold text-dark mb-2">No favorites yet</h3>
                        <p className="text-gray-500 mb-6">Start building your collection by clicking the heart icon on turfs.</p>
                        <Link to="/" className="inline-block bg-primary text-white px-6 py-3 rounded-xl font-bold hover:bg-green-600 transition shadow-lg shadow-green-200">
                            Explore Turfs
                        </Link>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {favorites.map(turf => (
                            <TurfCard
                                key={turf._id}
                                turf={turf}
                                isFavorite={true}
                                onToggleFavorite={handleToggleFavorite}
                            />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Favorites;
