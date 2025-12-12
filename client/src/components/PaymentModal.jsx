import React, { useState, useContext } from 'react';
import { CreditCard, CheckCircle, X, ShieldCheck } from 'lucide-react';
import { loadRazorpay } from '../utils/loadRazorpay';
import { AuthContext } from '../context/AuthContext';

const PaymentModal = ({ amount, onClose, onPaymentSuccess }) => {
    const [loading, setLoading] = useState(false);
    const [step, setStep] = useState(1); // 1: Method, 2: Processing, 3: Success
    const { user } = useContext(AuthContext);

    const handlePay = async () => {
        setLoading(true);

        const res = await loadRazorpay();
        if (!res) {
            alert('Razorpay SDK failed to load. Are you online?');
            setLoading(false);
            return;
        }

        const token = localStorage.getItem('token');
        if (!token) {
            alert('Please login to continue');
            return;
        }

        try {
            // 1. Create Order
            const result = await fetch('http://localhost:5000/api/payment/orders', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'x-auth-token': token
                },
                body: JSON.stringify({ amount: amount })
            });

            const data = await result.json();

            if (!result.ok) {
                alert(data.msg || "Server error. Are API keys set?");
                setLoading(false);
                return;
            }

            const { id: order_id, currency } = data;

            // 2. Open Razorpay
            const options = {
                key: "YOUR_RAZORPAY_KEY_ID_HERE", // Ideally fetch this from backend public config or assume user puts it in env and we don't need it here if auth handles it? No, key is needed for client.
                // Actually, for client side "key", it is the Key ID. We can fetch it or hardcode if user provides. 
                // Since user has to provide it, maybe we should fetch it from a /api/config route? 
                // For now, I will assume the backend returns it or I will make a call to get it. 
                // Update: I will fetch the key from backend first or let the user manually replace it. 
                // Better approach: have a route `GET /api/payment/key`
                amount: data.amount,
                currency: currency,
                name: "Turf Booking",
                description: "Turf Slot Booking",
                order_id: order_id,
                handler: async function (response) {
                    setStep(2);
                    const verifyData = {
                        razorpay_order_id: response.razorpay_order_id,
                        razorpay_payment_id: response.razorpay_payment_id,
                        razorpay_signature: response.razorpay_signature
                    };

                    // 3. Verify Payment
                    const verifyRes = await fetch('http://localhost:5000/api/payment/verify', {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            'x-auth-token': token
                        },
                        body: JSON.stringify(verifyData)
                    });

                    const verifyJson = await verifyRes.json();

                    if (verifyJson.success) {
                        setStep(3);
                        setTimeout(() => {
                            onPaymentSuccess(response.razorpay_payment_id);
                        }, 1500);
                    } else {
                        alert("Payment verification failed");
                        setStep(1);
                        setLoading(false);
                    }
                },
                prefill: {
                    name: user?.name || "",
                    email: user?.email || "",
                    contact: user?.phone || ""
                },
                notes: {
                    address: "Turf Booking Address"
                },
                theme: {
                    color: "#059669"
                }
            };

            // Fetch Key ID from backend to avoid hardcoding
            // I will add a fetch for the key
            const keyRes = await fetch('http://localhost:5000/api/payment/key', {
                headers: { 'x-auth-token': token }
            });
            const keyData = await keyRes.json();
            options.key = keyData.key;

            const paymentObject = new window.Razorpay(options);
            paymentObject.open();
            setLoading(false); // Modal stays open but loading button spinner stops

        } catch (err) {
            console.error(err);
            alert("Payment initialization failed");
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
            <div className="bg-white w-full max-w-md rounded-3xl overflow-hidden shadow-2xl relative">

                {/* Header */}
                <div className="bg-gray-50 px-6 py-4 border-b border-gray-100 flex justify-between items-center">
                    <h3 className="font-bold text-lg flex items-center gap-2">
                        <ShieldCheck className="w-5 h-5 text-green-600" />
                        Secure Payment
                    </h3>
                    <button onClick={onClose} className="text-gray-400 hover:text-dark">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Content */}
                <div className="p-8">
                    {step === 1 && (
                        <>
                            <div className="text-center mb-8">
                                <p className="text-gray-500 text-sm uppercase tracking-wide font-bold mb-1">Paying Amount</p>
                                <h2 className="text-4xl font-extrabold text-dark">₹{amount}</h2>
                            </div>

                            <div className="space-y-3 mb-8">
                                <button onClick={handlePay} disabled={loading} className="w-full flex items-center justify-between p-4 border border-gray-200 rounded-xl hover:border-primary hover:bg-green-50/50 transition-all group disabled:opacity-50">
                                    <div className="flex items-center gap-3">
                                        <div className="bg-blue-100 text-blue-600 p-2 rounded-lg">
                                            <span className="font-bold text-xs">UPI</span>
                                        </div>
                                        <div className="text-left">
                                            <p className="font-bold text-dark group-hover:text-primary transition-colors">Pay with Razorpay</p>
                                            <p className="text-xs text-gray-400">Cards, UPI, Netbanking</p>
                                        </div>
                                    </div>
                                    <div className="w-4 h-4 rounded-full border border-gray-300 group-hover:border-primary group-hover:bg-primary"></div>
                                </button>
                            </div>

                            <p className="text-center text-xs text-gray-400 flex items-center justify-center gap-1">
                                <ShieldCheck className="w-3 h-3" />
                                128-bit Encrypted. Safe & Secure.
                            </p>
                        </>
                    )}

                    {step === 2 && (
                        <div className="text-center py-8">
                            <div className="relative w-20 h-20 mx-auto mb-6">
                                <div className="absolute inset-0 border-4 border-gray-100 rounded-full"></div>
                                <div className="absolute inset-0 border-4 border-primary rounded-full border-t-transparent animate-spin"></div>
                            </div>
                            <h3 className="text-xl font-bold mb-2">Verifying Payment...</h3>
                            <p className="text-gray-500">Please do not close this window.</p>
                        </div>
                    )}

                    {step === 3 && (
                        <div className="text-center py-8 animate-in zoom-in duration-300">
                            <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
                                <CheckCircle className="w-10 h-10" />
                            </div>
                            <h3 className="text-2xl font-bold mb-2 text-green-600">Payment Successful!</h3>
                            <p className="text-gray-500">Booking your slot...</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default PaymentModal;
