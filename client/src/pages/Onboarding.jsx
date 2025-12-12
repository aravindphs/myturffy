import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { ArrowRight, User, MapPin, Phone, CheckCircle } from 'lucide-react';
import Button from '../components/Button';

const Onboarding = () => {
    const { user, login } = useContext(AuthContext); // Re-login/update user context might be needed
    const navigate = useNavigate();

    // Steps: 0: Welcome/Age, 1: Gender, 2: City, 3: Phone
    const [step, setStep] = useState(0);
    const [formData, setFormData] = useState({
        age: '',
        gender: '',
        city: '',
        phone: ''
    });
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleGenderSelect = (gender) => {
        setFormData({ ...formData, gender });
        // Auto advance after short delay for visual feedback
        setTimeout(() => setStep(step + 1), 300);
    };

    const nextStep = (e) => {
        if (e) e.preventDefault();
        setStep(step + 1);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        const token = localStorage.getItem('token');

        try {
            const userId = user.id || user._id;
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
                // Update local storage with fresh user data
                const updatedUser = data; // Backend returns the updated user object
                const currentToken = localStorage.getItem('token');

                // Update Context and LocalStorage
                login(updatedUser, currentToken);

                alert("Profile Updated!");
                navigate('/');
                // No need to reload if we correctly updated context
            } else {
                alert(data.msg || "Update failed");
            }
        } catch (err) {
            console.error(err);
            alert("Something went wrong");
        } finally {
            setLoading(false);
        }
    };

    const renderStep = () => {
        switch (step) {
            case 0:
                return (
                    <div className="animate-fade-in-up">
                        <h2 className="text-3xl font-bold mb-2">How old are you?</h2>
                        <p className="text-gray-500 mb-8">This helps us recommend appropriate venues.</p>
                        <form onSubmit={nextStep}>
                            <input
                                type="number"
                                name="age"
                                value={formData.age}
                                onChange={handleChange}
                                placeholder="Enter your age"
                                className="w-full text-4xl font-bold bg-transparent border-b-2 border-gray-200 focus:border-primary outline-none py-4 text-center mb-8 placeholder-gray-200"
                                autoFocus
                                required
                            />
                            <Button className="w-full py-4 text-lg rounded-2xl shadow-xl shadow-green-200">
                                Continue <ArrowRight className="w-5 h-5 ml-2" />
                            </Button>
                        </form>
                    </div>
                );
            case 1:
                return (
                    <div className="animate-fade-in-up">
                        <h2 className="text-3xl font-bold mb-2">Gender</h2>
                        <p className="text-gray-500 mb-8">Select the option that best describes you.</p>
                        <div className="space-y-4">
                            {['Male', 'Female', 'Prefer not to say'].map((g) => (
                                <button
                                    key={g}
                                    onClick={() => handleGenderSelect(g)}
                                    className={`w-full p-6 text-left rounded-2xl border-2 transition-all flex justify-between items-center group
                                    ${formData.gender === g
                                            ? 'border-primary bg-green-50 text-dark'
                                            : 'border-gray-100 bg-white hover:border-green-200 hover:bg-gray-50 text-gray-600'}`}
                                >
                                    <span className="text-xl font-bold">{g}</span>
                                    {formData.gender === g && <CheckCircle className="w-6 h-6 text-primary" />}
                                </button>
                            ))}
                        </div>
                    </div>
                );
            case 2:
                return (
                    <div className="animate-fade-in-up">
                        <h2 className="text-3xl font-bold mb-2">Where do you live?</h2>
                        <p className="text-gray-500 mb-8">We'll show you turfs near your city.</p>
                        <form onSubmit={nextStep}>
                            <div className="relative">
                                <MapPin className="absolute top-4 left-4 text-gray-400 w-6 h-6" />
                                <input
                                    type="text"
                                    name="city"
                                    value={formData.city}
                                    onChange={handleChange}
                                    placeholder="Enter your city"
                                    className="w-full pl-14 pr-4 py-4 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-primary focus:border-transparent outline-none text-lg font-medium mb-8"
                                    autoFocus
                                    required
                                />
                            </div>
                            <Button className="w-full py-4 text-lg rounded-2xl shadow-xl shadow-green-200">
                                Continue <ArrowRight className="w-5 h-5 ml-2" />
                            </Button>
                        </form>
                    </div>
                );
            case 3:
                return (
                    <div className="animate-fade-in-up">
                        <h2 className="text-3xl font-bold mb-2">Last step!</h2>
                        <p className="text-gray-500 mb-8">Add your phone number to secure your account.</p>
                        <form onSubmit={handleSubmit}>
                            <div className="relative">
                                <Phone className="absolute top-4 left-4 text-gray-400 w-6 h-6" />
                                <input
                                    type="tel"
                                    name="phone"
                                    value={formData.phone}
                                    onChange={handleChange}
                                    placeholder="Phone Number"
                                    className="w-full pl-14 pr-4 py-4 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-primary focus:border-transparent outline-none text-lg font-medium mb-8"
                                    autoFocus
                                    required
                                />
                            </div>
                            <Button className="w-full py-4 text-lg rounded-2xl shadow-xl shadow-green-200 disabled:opacity-70" disabled={loading}>
                                {loading ? 'Setting up...' : 'Finish Setup'}
                            </Button>
                        </form>
                    </div>
                );
            default:
                return null;
        }
    };

    return (
        <div className="min-h-screen bg-white flex flex-col relative overflow-hidden font-sans">
            {/* Background Gradients */}
            <div className="absolute top-[-20%] right-[-10%] w-[600px] h-[600px] bg-green-200/40 rounded-full blur-[100px] pointer-events-none"></div>
            <div className="absolute bottom-[-20%] left-[-10%] w-[500px] h-[500px] bg-blue-200/40 rounded-full blur-[100px] pointer-events-none"></div>

            {/* Progress Bar */}
            <div className="w-full h-2 bg-gray-100">
                <div
                    className="h-full bg-gradient-to-r from-primary to-green-400 transition-all duration-500 ease-out"
                    style={{ width: `${((step + 1) / 4) * 100}%` }}
                ></div>
            </div>

            <div className="flex-1 flex flex-col justify-center max-w-lg mx-auto w-full px-6 py-12 relative z-10">
                <div className="mb-8">
                    <span className="text-xs font-bold text-primary uppercase tracking-widest bg-green-50 px-3 py-1 rounded-full">Step {step + 1} of 4</span>
                </div>

                {renderStep()}

                {step > 0 && (
                    <button
                        onClick={() => setStep(step - 1)}
                        className="mt-8 text-gray-400 text-sm font-bold hover:text-dark transition-colors self-center"
                    >
                        Go Back
                    </button>
                )}
            </div>
        </div>
    );
};

export default Onboarding;
