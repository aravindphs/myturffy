import React from 'react';
import { MapPin, Star, Zap, Heart, CheckCircle } from 'lucide-react';
import { Link } from 'react-router-dom';

const TurfCard = ({ turf, isFavorite, onToggleFavorite }) => {
    return (
        <Link to={`/turf/${turf._id}`} className="group bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all duration-300 block">
            <div className="h-56 overflow-hidden relative">
                <img
                    src={turf.images[0] || 'https://via.placeholder.com/400x300'}
                    alt={turf.name}
                    className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute top-4 right-4 flex gap-2">
                    <button
                        onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            if (onToggleFavorite) onToggleFavorite(turf._id);
                        }}
                        className="bg-white/90 backdrop-blur-sm p-1.5 rounded-lg shadow-sm hover:scale-110 transition-transform relative z-10"
                    >

                        <Heart className={`w-4 h-4 ${isFavorite ? 'text-green-600 fill-green-600' : 'text-gray-400'}`} />
                    </button>
                    <div className="bg-white/90 backdrop-blur-sm px-2 py-1 rounded-lg flex items-center shadow-sm">
                        <Star className="w-4 h-4 text-yellow-500 fill-current" />
                        <span className="ml-1 text-sm font-bold text-dark">{turf.rating || 0} <span className="text-gray-400 text-xs">({turf.reviewCount || 0})</span></span>
                    </div>
                </div>
                {turf.verified && (
                    <div className="absolute top-4 left-4 bg-blue-500/90 backdrop-blur-md px-2 py-1 rounded-lg flex items-center shadow-lg">
                        <CheckCircle className="w-3 h-3 text-white mr-1" />
                        <span className="text-xs font-bold text-white uppercase tracking-wide">Verified</span>
                    </div>
                )}
                {turf.amenities.includes('Floodlights') && (
                    <div className="absolute bottom-4 left-4 bg-dark/80 backdrop-blur-md px-3 py-1 rounded-full flex items-center">
                        <Zap className="w-3 h-3 text-yellow-400 mr-1" />
                        <span className="text-xs font-bold text-white uppercase tracking-wide">Floodlights</span>
                    </div>
                )}
            </div>
            <div className="p-5">
                <div className="flex justify-between items-start mb-2">
                    <div>
                        <h3 className="text-xl font-bold text-dark group-hover:text-primary transition-colors duration-200">{turf.name}</h3>
                        <div className="flex items-center text-gray-500 text-sm mt-1">
                            <MapPin className="w-4 h-4 mr-1 text-gray-400" />
                            {turf.location}
                        </div>
                    </div>
                </div>

                <div className="flex flex-wrap gap-2 my-4">
                    {turf.sports.slice(0, 3).map((sport, index) => (
                        <span key={index} className="text-xs font-semibold bg-gray-50 text-gray-600 border border-gray-100 px-2 py-1 rounded-md">
                            {sport}
                        </span>
                    ))}
                </div>

                <div className="flex justify-between items-center mt-4 pt-4 border-t border-gray-50">
                    <div>
                        <span className="text-xs text-gray-400 font-medium uppercase tracking-wider block mb-1">Price per hour</span>
                        <div className="flex items-baseline">
                            <span className="text-lg font-bold text-dark">₹{turf.pricePerHour}</span>
                        </div>
                    </div>
                    <span className="bg-primary text-white px-5 py-2.5 rounded-xl font-medium hover:bg-green-700 transition-colors shadow-lg shadow-green-200">
                        Book Now
                    </span>
                </div>
            </div>
        </Link>
    );
};

export default TurfCard;
