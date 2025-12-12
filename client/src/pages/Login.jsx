import React, { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import Button from '../components/Button';
import SocialLogin from '../components/SocialLogin';

const Login = () => {
    const [formData, setFormData] = useState({ email: '', password: '' });
    const { login } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const res = await fetch('http://localhost:5000/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });
            const data = await res.json();
            if (res.ok) {
                login(data.user, data.token);
                if (data.user.role === 'owner') {
                    navigate('/owner-dashboard');
                } else {
                    navigate('/');
                }
            } else {
                alert(data.msg || 'Login Failed');
            }
        } catch (err) {
            console.error(err);
            alert('Error logging in');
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
                if (resData.user.role === 'owner') {
                    navigate('/owner-dashboard');
                } else {
                    navigate('/');
                }
            } else {
                alert(resData.msg || 'Social Login Failed');
            }
        } catch (err) {
            console.error(err);
            alert('Error with Social Login');
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col">
            <Navbar />
            <div className="flex-1 flex items-center justify-center p-6">
                <div className="bg-white p-8 rounded-xl shadow-lg w-full max-w-md">
                    <h2 className="text-2xl font-bold mb-6 text-center text-dark">Welcome Back</h2>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-1">Email</label>
                            <input
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                className="w-full border rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-primary"
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-1">Password</label>
                            <input
                                type="password"
                                name="password"
                                value={formData.password}
                                onChange={handleChange}
                                className="w-full border rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-primary"
                                required
                            />
                            <div className="flex justify-end mt-1">
                                <Link to="/forgot-password" className="text-xs text-primary hover:underline">
                                    Forgot Password?
                                </Link>
                            </div>
                        </div>
                        <Button className="w-full py-3 mt-4">Login</Button>
                    </form>

                    <SocialLogin
                        onSuccess={handleSocialAuth}
                    />

                    <p className="mt-6 text-center text-sm text-gray-600">
                        Don't have an account? <Link to="/signup" className="text-primary font-bold">Sign Up</Link>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Login;
