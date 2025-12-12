import React, { useState, useContext } from 'react';
import Navbar from '../components/Navbar';
import Button from '../components/Button';
import { User, Phone, MapPin, Briefcase, Mail, CheckCircle } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const BecomeOwner = () => {
    const { user } = useContext(AuthContext);
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        name: user?.name || '',
        phone: user?.phone || '',
        city: '',
        turfName: '',
        email: user?.email || ''
    });
    const [submitted, setSubmitted] = useState(false);

    const onChange = e => setFormData({ ...formData, [e.target.name]: e.target.value });

    const onSubmit = async e => {
        e.preventDefault();

        try {
            const res = await fetch('http://localhost:5000/api/admin/request-owner', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ ...formData, userId: user?._id })
            });

            if (res.ok) {
                setSubmitted(true);
            } else {
                alert("Failed to submit request");
            }
        } catch (err) {
            console.error(err);
            alert("Error submitting request");
        }
    };

    if (submitted) {
        return (
            <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
                <Navbar />
                <div className="flex-1 flex items-center justify-center px-6">
                    <div className="bg-white p-10 rounded-3xl shadow-xl w-full max-w-md text-center border border-gray-100 animate-in zoom-in duration-300">
                        <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
                            <CheckCircle className="w-10 h-10" />
                        </div>
                        <h2 className="text-2xl font-bold text-dark mb-4">Request Submitted!</h2>
                        <p className="text-gray-500 mb-8">
                            Thank you for your interest in partnering with us. Our team will review your details and contact you shortly.
                        </p>
                        <Button onClick={() => navigate('/')} className="w-full">
                            Back to Home
                        </Button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
            <Navbar />
            <div className="flex-1 flex items-center justify-center px-6 py-12">
                <div className="bg-white p-8 rounded-3xl shadow-xl w-full max-w-lg border border-gray-100">
                    <div className="text-center mb-8">
                        <h2 className="text-3xl font-bold text-dark mb-2">Partner with Us</h2>
                        <p className="text-gray-500">List your turf and start getting bookings today.</p>
                    </div>

                    <form onSubmit={onSubmit} className="space-y-4">
                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-1 ml-1">Contact Name</label>
                            <div className="relative">
                                <User className="absolute top-3.5 left-4 text-gray-400 w-5 h-5" />
                                <input
                                    type="text"
                                    name="name"
                                    value={formData.name}
                                    onChange={onChange}
                                    className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary outline-none"
                                    required
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-1 ml-1">Turf Name</label>
                            <div className="relative">
                                <Briefcase className="absolute top-3.5 left-4 text-gray-400 w-5 h-5" />
                                <input
                                    type="text"
                                    name="turfName"
                                    value={formData.turfName}
                                    onChange={onChange}
                                    className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary outline-none"
                                    required
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-1 ml-1">City</label>
                            <div className="relative">
                                <MapPin className="absolute top-3.5 left-4 text-gray-400 w-5 h-5" />
                                <input
                                    type="text"
                                    name="city"
                                    value={formData.city}
                                    onChange={onChange}
                                    className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary outline-none"
                                    required
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-1 ml-1">Phone Number</label>
                            <div className="relative">
                                <Phone className="absolute top-3.5 left-4 text-gray-400 w-5 h-5" />
                                <input
                                    type="tel"
                                    name="phone"
                                    value={formData.phone}
                                    onChange={onChange}
                                    className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary outline-none"
                                    required
                                />
                            </div>
                        </div>

                        {/* Optional Email if user not logged in or wants to provide diff */}
                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-1 ml-1">Email (Optional)</label>
                            <div className="relative">
                                <Mail className="absolute top-3.5 left-4 text-gray-400 w-5 h-5" />
                                <input
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={onChange}
                                    className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary outline-none"
                                />
                            </div>
                        </div>

                        <Button className="w-full py-4 text-lg font-bold shadow-green-200 shadow-lg mt-4">
                            Submit Request
                        </Button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default BecomeOwner;
