import React, { useState, useContext } from 'react';
import Navbar from '../components/Navbar';
import Button from '../components/Button';
import { Mail, Lock, User, Briefcase } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import SocialLogin from '../components/SocialLogin';

const Signup = () => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        role: 'user' // Default to user always
    });
    const { login } = useContext(AuthContext);
    const navigate = useNavigate();

    const { name, email, password } = formData;

    const onChange = e => setFormData({ ...formData, [e.target.name]: e.target.value });

    const onSubmit = async e => {
        e.preventDefault();
        try {
            const res = await fetch('http://localhost:5000/api/auth/register', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(formData)
            });

            const data = await res.json();

            if (res.ok) {
                // Redirect to OTP verification
                navigate('/verify-otp', { state: { email } });
            } else {
                alert(data.msg || "Registration failed");
            }
        } catch (err) {
            console.error(err);
            alert("Registration Error");
        }
    };

    const handleSocialAuth = async (provider, data) => {
        try {
            const res = await fetch(`http://localhost:5000/api/auth/${provider}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
            const resData = await res.json();
            if (res.ok) {
                login(resData.user, resData.token);
                // Signup usually redirects to home
                navigate('/');
            } else {
                alert(resData.msg || 'Social Signup Failed');
            }
        } catch (err) {
            console.error(err);
            alert('Error with Social Signup');
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
            <Navbar />
            <div className="flex-1 flex items-center justify-center px-6">
                <div className="bg-white p-8 rounded-3xl shadow-xl w-full max-w-md border border-gray-100">
                    <h2 className="text-3xl font-bold text-center mb-2 text-dark">Join SportsTurfPro</h2>
                    <p className="text-center text-gray-500 mb-8">Create your account to start booking.</p>

                    <form onSubmit={onSubmit} className="space-y-5">

                        <div className="relative">
                            <User className="absolute top-3.5 left-4 text-gray-400 w-5 h-5" />
                            <input
                                type="text"
                                name="name"
                                value={name}
                                onChange={onChange}
                                placeholder="Full Name"
                                className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all"
                                required
                            />
                        </div>
                        <div className="relative">
                            <Mail className="absolute top-3.5 left-4 text-gray-400 w-5 h-5" />
                            <input
                                type="email"
                                name="email"
                                value={email}
                                onChange={onChange}
                                placeholder="Email Address"
                                className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all"
                                required
                            />
                        </div>
                        <div className="relative">
                            <Lock className="absolute top-3.5 left-4 text-gray-400 w-5 h-5" />
                            <input
                                type="password"
                                name="password"
                                value={password}
                                onChange={onChange}
                                placeholder="Password"
                                className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all"
                                required
                            />
                        </div>

                        <Button className="w-full py-3 shadow-lg shadow-green-200 rounded-xl text-lg">
                            Sign Up
                        </Button>
                    </form>

                    <SocialLogin
                        onSuccess={handleSocialAuth}
                    />

                    <p className="mt-6 text-center text-gray-600">
                        Already have an account? <Link to="/login" className="text-primary font-bold hover:underline">Login</Link>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Signup;
