import React, { useContext, useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import { AuthContext } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import { User, Mail, Phone, MapPin, Calendar, ArrowRight } from 'lucide-react';

// InputField defined outside to prevent focus loss
const InputField = ({ label, name, type = "text", icon: Icon, value, onChange, isEditing, disabled = false }) => (
    <div>
        <label className="block text-xs font-bold text-gray-400 uppercase tracking-wide mb-1">{label}</label>
        <div className="relative">
            {Icon && <Icon className="absolute top-3 left-0 w-5 h-5 text-gray-400" />}
            <input
                type={type}
                value={value}
                onChange={onChange}
                disabled={!isEditing || disabled}
                className={`w-full py-2 ${Icon ? 'pl-8' : ''} bg-transparent border-b ${isEditing && !disabled ? 'border-primary' : 'border-gray-100'} focus:outline-none focus:border-primary transition-colors text-dark font-medium text-lg disabled:bg-transparent ${disabled ? 'text-gray-400 cursor-not-allowed' : ''}`}
            />
        </div>
    </div>
);

const Profile = () => {
    const { user, login } = useContext(AuthContext);
    const [isEditing, setIsEditing] = useState(false);
    const [bookings, setBookings] = useState([]);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        age: '',
        gender: '',
        city: ''
    });

    useEffect(() => {
        if (user) {
            fetchBookings();
            fetchUserProfile();
        }
    }, [user]);

    const fetchUserProfile = async () => {
        const token = localStorage.getItem('token');
        try {
            const userId = user.id || user._id;
            const res = await fetch(`http://localhost:5000/api/users/${userId}`, {
                headers: { 'x-auth-token': token }
            });
            const userData = await res.json();
            if (res.ok) {
                setFormData({
                    name: userData.name || '',
                    email: userData.email || '',
                    phone: userData.phone || '',
                    age: userData.age || '',
                    gender: userData.gender || 'Prefer not to say',
                    city: userData.city || ''
                });
                login(userData, token);
            }
        } catch (err) {
            console.error(err);
        }
    };

    const fetchBookings = async () => {
        const token = localStorage.getItem('token');
        try {
            const res = await fetch('http://localhost:5000/api/bookings/my-bookings', {
                headers: { 'x-auth-token': token }
            });
            const data = await res.json();
            // Ensure data is array
            if (Array.isArray(data)) {
                setBookings(data);
            }
        } catch (err) {
            console.error(err);
        }
    };

    const handleUpdateProfile = async (e) => {
        e.preventDefault();
        const token = localStorage.getItem('token');
        const userId = user.id || user._id;
        try {
            const res = await fetch(`http://localhost:5000/api/users/${userId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'x-auth-token': token
                },
                body: JSON.stringify(formData)
            });

            const data = await res.json();

            if (res.ok) {
                login(data, token);
                alert("Profile Updated Successfully");
                setIsEditing(false);
            } else {
                alert(data.msg || "Failed to update profile");
            }
        } catch (err) {
            console.error(err);
            alert("Something went wrong");
        }
    };

    if (!user) return <div className="p-10 text-center">Please login to view profile</div>;

    return (
        <div className="min-h-screen bg-gray-50 font-sans">
            <Navbar />
            <div className="max-w-4xl mx-auto px-6 py-24">
                <div className="flex justify-between items-center mb-2">
                    <div className="flex items-center gap-4">
                        <Link to="/" className="p-2 bg-white rounded-full shadow-sm hover:shadow-md transition-all text-gray-600 hover:text-primary">
                            <ArrowRight className="w-5 h-5 rotate-180" />
                        </Link>
                        <h1 className="text-3xl font-bold text-dark">My Profile</h1>
                    </div>
                    <button
                        onClick={() => isEditing ? handleUpdateProfile({ preventDefault: () => { } }) : setIsEditing(true)}
                        className={`px-6 py-2 rounded-xl font-bold transition-all ${isEditing ? 'bg-primary text-white shadow-lg shadow-green-200' : 'bg-white text-gray-600 shadow-sm hover:shadow-md'}`}
                    >
                        {isEditing ? 'Save Changes' : 'Edit Profile'}
                    </button>
                </div>
                <p className="text-gray-500 mb-8 ml-12">Manage your account settings and bookings.</p>

                <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden mb-8">
                    {/* Header */}
                    <div className="bg-primary/10 h-32 w-full relative">
                        <div className="absolute -bottom-12 left-8">
                            <div className="w-24 h-24 bg-white rounded-full p-1 shadow-md">
                                <div className="w-full h-full bg-green-100 rounded-full flex items-center justify-center text-primary">
                                    <User className="w-10 h-10" />
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="pt-16 pb-8 px-8">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                            {/* Editable Fields: Name, Phone, Age */}
                            <InputField
                                label="Full Name"
                                name="name"
                                icon={User}
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                isEditing={isEditing}
                            />

                            {/* Read-only Fields: Email */}
                            <InputField
                                label="Email Address"
                                name="email"
                                icon={Mail}
                                value={formData.email}
                                onChange={() => { }}
                                isEditing={isEditing}
                                disabled={true}
                            />

                            <InputField
                                label="Phone Number"
                                name="phone"
                                icon={Phone}
                                value={formData.phone}
                                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                isEditing={isEditing}
                            />

                            {/* Read-only Fields: City */}
                            <InputField
                                label="City"
                                name="city"
                                icon={MapPin}
                                value={formData.city}
                                onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                                isEditing={isEditing}
                                disabled={true}
                            />

                            <InputField
                                label="Age"
                                name="age"
                                type="number"
                                icon={Calendar}
                                value={formData.age}
                                onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                                isEditing={isEditing}
                            />

                            <div>
                                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wide mb-1">Gender</label>
                                <div className="relative">
                                    <User className="absolute top-3 left-0 w-5 h-5 text-gray-400" />
                                    <select
                                        value={formData.gender}
                                        onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                                        disabled={true} // Explicitly disabled
                                        className={`w-full py-2 pl-8 bg-transparent border-b border-gray-100 focus:outline-none transition-colors text-dark font-medium text-lg disabled:bg-transparent appearance-none cursor-not-allowed text-gray-400`}
                                    >
                                        <option value="Male">Male</option>
                                        <option value="Female">Female</option>
                                        <option value="Prefer not to say">Prefer not to say</option>
                                        <option value="Other">Other</option>
                                    </select>
                                </div>
                            </div>
                        </div>

                        {isEditing && (
                            <div className="mt-8 flex justify-end">
                                <button
                                    onClick={() => {
                                        setIsEditing(false);
                                        // Reset form
                                        if (user) {
                                            setFormData({
                                                name: user.name || '',
                                                email: user.email || '',
                                                phone: user.phone || '',
                                                age: user.age || '',
                                                gender: user.gender || 'Prefer not to say',
                                                city: user.city || ''
                                            });
                                        }
                                    }}
                                    className="text-gray-400 hover:text-red-500 font-bold text-sm"
                                >
                                    Cancel
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Profile;
