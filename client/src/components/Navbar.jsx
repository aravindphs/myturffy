import React, { useContext, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Button from './Button';
import { AuthContext } from '../context/AuthContext';
import { User, LogOut, ChevronDown } from 'lucide-react';

const Navbar = () => {
    const { user, logout } = useContext(AuthContext);
    const navigate = useNavigate();
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    const handleLogout = () => {
        logout();
        setIsMenuOpen(false);
        navigate('/');
    };

    return (
        <nav className="bg-white/90 backdrop-blur-md shadow-sm border-b border-gray-100 py-4 px-6 fixed w-full top-0 z-50 transition-all duration-300">
            <div className="max-w-7xl mx-auto flex justify-between items-center">
                <Link to="/" className="text-2xl font-bold text-dark tracking-tight flex items-center gap-1">
                    Sports<span className="text-primary">Turf</span>Pro
                </Link>

                <div className="hidden md:flex space-x-8 items-center font-medium text-gray-600">
                    {user && user.role === 'superAdmin' ? (
                        <Link to="/admin-dashboard" className="text-primary font-bold hover:text-green-700 transition-colors duration-200">Admin Panel</Link>
                    ) : user && user.role === 'owner' ? (
                        <>
                            <Link to="/owner-dashboard" className="hover:text-primary transition-colors duration-200">Dashboard</Link>
                            <Link to="/venue-bookings" className="hover:text-primary transition-colors duration-200">Bookings</Link>
                            <Link to="/offline-booking" className="hover:text-primary transition-colors duration-200">Offline Booking</Link>
                        </>
                    ) : (
                        <>
                            <Link to="/" className="hover:text-primary transition-colors duration-200">Home</Link>
                            <Link to="/explore" className="hover:text-primary transition-colors duration-200">Explore</Link>
                            {user && <Link to="/bookings" className="hover:text-primary transition-colors duration-200">My Bookings</Link>}
                        </>
                    )}
                </div>

                <div className="flex items-center space-x-4">
                    {user ? (
                        <div className="relative">
                            <button
                                onClick={() => setIsMenuOpen(!isMenuOpen)}
                                className="flex items-center space-x-2 text-dark hover:text-primary font-medium transition focus:outline-none p-1 rounded-lg hover:bg-gray-50"
                            >
                                <div className="w-9 h-9 rounded-full bg-green-100 flex items-center justify-center text-primary border border-green-200">
                                    <User className="w-5 h-5" />
                                </div>
                                <span className="hidden sm:block">{user.name.split(' ')[0]}</span>
                                <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${isMenuOpen ? 'rotate-180' : ''}`} />
                            </button>

                            {isMenuOpen && (
                                <div className="absolute right-0 mt-3 w-56 bg-white rounded-xl shadow-xl border border-gray-100 py-2 animate-in fade-in slide-in-from-top-2 duration-200">
                                    <div className="px-4 py-3 border-b border-gray-50 mb-1">
                                        <p className="text-sm font-bold text-gray-900">{user.name}</p>
                                        <p className="text-xs text-gray-500 truncate">{user.email}</p>
                                    </div>
                                    <Link
                                        to="/profile"
                                        className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 hover:text-primary transition-colors"
                                        onClick={() => setIsMenuOpen(false)}
                                    >
                                        Profile Settings
                                    </Link>
                                    <Link
                                        to="/bookings"
                                        className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 hover:text-primary transition-colors"
                                        onClick={() => setIsMenuOpen(false)}
                                    >
                                        My Bookings
                                    </Link>
                                    <Link
                                        to="/become-owner"
                                        className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 hover:text-primary transition-colors"
                                        onClick={() => setIsMenuOpen(false)}
                                    >
                                        Become a Turf Owner
                                    </Link>
                                    <div className="border-t my-1 border-gray-100"></div>
                                    <button
                                        onClick={handleLogout}
                                        className="w-full text-left px-4 py-2 text-sm text-red-500 hover:bg-red-50 flex items-center transition-colors"
                                    >
                                        <LogOut className="w-4 h-4 mr-2" />
                                        Logout
                                    </button>
                                </div>
                            )}
                        </div>
                    ) : (
                        <>
                            <Link to="/login">
                                <Button variant="outline" className="border-gray-300 text-gray-700 hover:border-primary hover:text-white hover:bg-primary">Login</Button>
                            </Link>
                            <Link to="/signup">
                                <Button className="shadow-lg shadow-green-200 hover:shadow-green-300 transition-all duration-300">Sign Up</Button>
                            </Link>
                        </>
                    )}
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
