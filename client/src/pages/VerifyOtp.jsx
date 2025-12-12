import React, { useState, useContext, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Button from '../components/Button';
import { AuthContext } from '../context/AuthContext';
import { ShieldCheck, Mail } from 'lucide-react';

const VerifyOtp = () => {
    const [otp, setOtp] = useState('');
    const [loading, setLoading] = useState(false);
    const location = useLocation();
    const navigate = useNavigate();
    const { login } = useContext(AuthContext);

    const email = location.state?.email;

    useEffect(() => {
        if (!email) {
            alert('No email found to verify. Please register again.');
            navigate('/signup');
        }
    }, [email, navigate]);

    const handleChange = (e) => {
        // Limit to 6 digits
        const value = e.target.value.replace(/\D/g, '').slice(0, 6);
        setOtp(value);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await fetch('http://localhost:5000/api/auth/verify-otp', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, otp })
            });
            const data = await res.json();

            if (res.ok) {
                login(data.user, data.token);
                navigate('/');
            } else {
                alert(data.msg || 'Verification failed');
            }
        } catch (err) {
            console.error(err);
            alert('Something went wrong');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
            <Navbar />
            <div className="flex-1 flex items-center justify-center px-6">
                <div className="bg-white p-8 rounded-3xl shadow-xl w-full max-w-md border border-gray-100 text-center">
                    <div className="w-16 h-16 bg-green-100 text-primary rounded-full flex items-center justify-center mx-auto mb-6">
                        <ShieldCheck className="w-8 h-8" />
                    </div>

                    <h2 className="text-2xl font-bold text-dark mb-2">Check your inbox</h2>
                    <p className="text-gray-500 mb-6">
                        We sent a verification code to <span className="font-semibold text-dark">{email}</span>.
                    </p>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div>
                            <input
                                type="text"
                                value={otp}
                                onChange={handleChange}
                                placeholder="Enter 6-digit Code"
                                className="w-full text-center text-3xl tracking-widest font-bold py-4 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all"
                                required
                            />
                        </div>

                        <Button className="w-full py-3 shadow-lg shadow-green-200 rounded-xl text-lg flex items-center justify-center">
                            {loading ? 'Verifying...' : 'Verify Email'}
                        </Button>
                    </form>

                    <div className="mt-6 text-sm text-gray-500">
                        Didn't receive the code? <button className="text-primary font-bold hover:underline">Resend</button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default VerifyOtp;
