import React, { useState, useEffect, useContext } from 'react';
import Navbar from '../components/Navbar';
import Button from '../components/Button';
import { AuthContext } from '../context/AuthContext';
import {
    CheckCircle, XCircle, User, Loader, ShieldAlert,
    BarChart2, MapPin, Users, MessageSquare, AlertTriangle, DollarSign
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const AdminDashboard = () => {
    const { user } = useContext(AuthContext);
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('analytics'); // analytics, requests, users, turfs, moderation
    const [loading, setLoading] = useState(false);

    // Data States
    const [analytics, setAnalytics] = useState(null);
    const [requests, setRequests] = useState([]);
    const [turfsList, setTurfsList] = useState([]);
    const [financeList, setFinanceList] = useState([]);
    const [usersList, setUsersList] = useState([]);
    const [announcement, setAnnouncement] = useState('');
    const [activeAnnouncement, setActiveAnnouncement] = useState(null);

    useEffect(() => {
        // if (user && user.role !== 'superAdmin') {
        //     navigate('/'); 
        // } else {
        fetchData(activeTab);
        // }
    }, [user, activeTab]);

    const fetchData = async (tab) => {
        setLoading(true);
        const token = localStorage.getItem('token');
        const headers = { 'x-auth-token': token };

        try {
            if (tab === 'analytics') {
                const res = await fetch('http://localhost:5000/api/admin/analytics', { headers });
                const data = await res.json();
                setAnalytics(data);
            } else if (tab === 'requests') {
                const res = await fetch('http://localhost:5000/api/admin/requests', { headers });
                const data = await res.json();
                setRequests(Array.isArray(data) ? data : []);
            } else if (tab === 'users') {
                const res = await fetch('http://localhost:5000/api/admin/users', { headers });
                const data = await res.json();
                setUsersList(data);
            } else if (tab === 'turfs') {
                const res = await fetch('http://localhost:5000/api/admin/turfs', { headers });
                const data = await res.json();
                setTurfsList(Array.isArray(data) ? data : []);
            } else if (tab === 'finance') {
                const res = await fetch('http://localhost:5000/api/admin/finance', { headers });
                const data = await res.json();
                setFinanceList(Array.isArray(data) ? data : []);
            } else if (tab === 'moderation') {
                const res = await fetch('http://localhost:5000/api/admin/active-announcement', { headers });
                const data = await res.json();
                setActiveAnnouncement(data);
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleRequestAction = async (id, action, userId) => {
        if (!confirm(`Are you sure you want to ${action} this request?`)) return;
        const token = localStorage.getItem('token');
        try {
            await fetch(`http://localhost:5000/api/admin/request-action/${id}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'x-auth-token': token },
                body: JSON.stringify({ action, userId })
            });
            fetchData('requests');
        } catch (err) { alert("Error"); }
    };

    const handleUserAction = async (id, action) => {
        if (!confirm(`Confirm ${action} for this user?`)) return;
        const token = localStorage.getItem('token');
        try {
            await fetch(`http://localhost:5000/api/admin/user-action/${id}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'x-auth-token': token },
                body: JSON.stringify({ action })
            });
            fetchData('users');
            alert(`User ${action}ed`);
        } catch (err) { alert("Error"); }
    };

    const handleTurfAction = async (id, action) => {
        const token = localStorage.getItem('token');
        try {
            await fetch(`http://localhost:5000/api/admin/turf-action/${id}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'x-auth-token': token },
                body: JSON.stringify({ action })
            });
            fetchData('turfs');
        } catch (err) { alert("Error"); }
    };

    const handlePayout = async (id) => {
        if (!confirm("Confirm Payout?")) return;
        const token = localStorage.getItem('token');
        try {
            await fetch(`http://localhost:5000/api/admin/payout/${id}`, {
                method: 'POST',
                headers: { 'x-auth-token': token }
            });
            fetchData('finance');
        } catch (err) { alert("Error"); }
    };

    const postAnnouncement = async () => {
        if (!announcement) return;
        const token = localStorage.getItem('token');
        try {
            await fetch('http://localhost:5000/api/admin/announcements', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'x-auth-token': token },
                body: JSON.stringify({ message: announcement })
            });
            setAnnouncement('');
            fetchData('moderation');
            alert("Announcement Posted");
        } catch (err) { alert("Error"); }
    };

    const deleteAnnouncement = async () => {
        if (!confirm("Remove active announcement?")) return;
        const token = localStorage.getItem('token');
        try {
            await fetch('http://localhost:5000/api/admin/announcements', {
                method: 'DELETE',
                headers: { 'x-auth-token': token }
            });
            setActiveAnnouncement(null);
            alert("Announcement Removed");
        } catch (err) { alert("Error"); }
    };

    if (!user || user.role !== 'superAdmin') {
        return <div className="p-10 text-center">Access Denied</div>;
    }

    return (
        <div className="min-h-screen bg-gray-50 font-sans">
            <Navbar />
            <div className="max-w-7xl mx-auto px-6 py-24">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                    <div>
                        <h1 className="text-3xl font-bold text-dark">Super Admin</h1>
                        <p className="text-gray-500">Platform Overview & Control</p>
                    </div>
                </div>

                {/* Tabs */}
                <div className="flex overflow-x-auto gap-2 bg-white p-2 rounded-xl shadow-sm border border-gray-100 mb-8">
                    {[
                        { id: 'analytics', label: 'Analytics', icon: BarChart2 },
                        { id: 'requests', label: 'Owner Requests', icon: MapPin },
                        { id: 'users', label: 'Users', icon: Users },
                        { id: 'turfs', label: 'Turf Management', icon: ShieldAlert },
                        { id: 'finance', label: 'Finance', icon: DollarSign },
                        { id: 'moderation', label: 'Moderation', icon: MessageSquare },
                    ].map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-all whitespace-nowrap ${activeTab === tab.id ? 'bg-primary text-white shadow-md' : 'text-gray-500 hover:bg-gray-50'
                                }`}
                        >
                            <tab.icon className="w-4 h-4" />
                            {tab.label}
                        </button>
                    ))}
                </div>

                <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 min-h-[400px]">
                    {loading ? (
                        <div className="flex justify-center items-center h-40">
                            <Loader className="w-8 h-8 animate-spin text-primary" />
                        </div>
                    ) : (
                        <>
                            {/* ANALYTICS TAB */}
                            {activeTab === 'analytics' && analytics && (
                                <div className="space-y-8">
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                        <div className="bg-green-50 p-6 rounded-2xl border border-green-100">
                                            <div className="flex items-center gap-3 mb-2">
                                                <div className="p-2 bg-green-100 rounded-lg text-green-600"><DollarSign className="w-6 h-6" /></div>
                                                <h3 className="text-gray-500 font-bold">Total Revenue</h3>
                                            </div>
                                            <p className="text-3xl font-bold text-dark">₹{analytics.totalRevenue.toLocaleString()}</p>
                                        </div>
                                        <div className="bg-blue-50 p-6 rounded-2xl border border-blue-100">
                                            <div className="flex items-center gap-3 mb-2">
                                                <div className="p-2 bg-blue-100 rounded-lg text-blue-600"><CheckCircle className="w-6 h-6" /></div>
                                                <h3 className="text-gray-500 font-bold">Total Bookings</h3>
                                            </div>
                                            <p className="text-3xl font-bold text-dark">{analytics.totalBookings}</p>
                                        </div>
                                    </div>

                                    <div>
                                        <h3 className="text-lg font-bold mb-4">Booking Trends (Last 7 Days)</h3>
                                        <div className="h-80 w-full">
                                            <ResponsiveContainer width="100%" height="100%">
                                                <LineChart data={analytics.trends}>
                                                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                                    <XAxis dataKey="date" />
                                                    <YAxis allowDecimals={false} />
                                                    <Tooltip />
                                                    <Line type="monotone" dataKey="count" stroke="#059669" strokeWidth={3} dot={{ r: 4 }} />
                                                </LineChart>
                                            </ResponsiveContainer>
                                        </div>
                                    </div>

                                    <div>
                                        <h3 className="text-lg font-bold mb-4">Top Performing Turfs</h3>
                                        <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">
                                            {analytics.topTurfs.map((t, i) => (
                                                <div key={i} className="flex justify-between items-center p-4 border-b last:border-0 hover:bg-gray-50">
                                                    <div className="flex items-center gap-3">
                                                        <span className="w-6 h-6 flex items-center justify-center bg-gray-100 rounded-full text-xs font-bold text-gray-500">{i + 1}</span>
                                                        <span className="font-medium text-dark">{t.name}</span>
                                                    </div>
                                                    <div className="text-right">
                                                        <div className="font-bold text-green-600">₹{t.revenue.toLocaleString()}</div>
                                                        <div className="text-xs text-gray-400">{t.bookings} bookings</div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* REQUESTS TAB */}
                            {activeTab === 'requests' && (
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left">
                                        <thead className="text-xs font-bold text-gray-400 uppercase border-b">
                                            <tr>
                                                <th className="p-4">Name</th>
                                                <th className="p-4">Contact</th>
                                                <th className="p-4">Turf Details</th>
                                                <th className="p-4">Status</th>
                                                <th className="p-4">Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y">
                                            {requests.map(req => (
                                                <tr key={req._id}>
                                                    <td className="p-4 font-bold">{req.name}</td>
                                                    <td className="p-4 text-sm">
                                                        <div>{req.phone}</div>
                                                        <div className="text-gray-400">{req.email}</div>
                                                    </td>
                                                    <td className="p-4 text-sm">
                                                        <div className="font-medium">{req.turfName}</div>
                                                        <div className="text-gray-400">{req.city}</div>
                                                    </td>
                                                    <td className="p-4">
                                                        <span className={`px-2 py-1 rounded text-xs font-bold uppercase ${req.status === 'approved' ? 'bg-green-100 text-green-700' :
                                                            req.status === 'rejected' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'
                                                            }`}>{req.status}</span>
                                                    </td>
                                                    <td className="p-4 flex gap-2">
                                                        {req.status === 'pending' && (
                                                            <>
                                                                <button onClick={() => handleRequestAction(req._id, 'approve', req.userId)} className="text-green-600 hover:bg-green-50 p-2 rounded"><CheckCircle className="w-5 h-5" /></button>
                                                                <button onClick={() => handleRequestAction(req._id, 'reject', req.userId)} className="text-red-600 hover:bg-red-50 p-2 rounded"><XCircle className="w-5 h-5" /></button>
                                                            </>
                                                        )}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}

                            {/* USERS TAB */}
                            {activeTab === 'users' && (
                                <div>
                                    <div className="overflow-x-auto">
                                        <table className="w-full text-left">
                                            <thead className="text-xs font-bold text-gray-400 uppercase border-b">
                                                <tr>
                                                    <th className="p-4">Name</th>
                                                    <th className="p-4">Email</th>
                                                    <th className="p-4">Role</th>
                                                    <th className="p-4">Status</th>
                                                    <th className="p-4">Actions</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y">
                                                {usersList.map((u) => (
                                                    <tr key={u._id}>
                                                        <td className="p-4 font-medium">{u.name}</td>
                                                        <td className="p-4 text-gray-500">{u.email}</td>
                                                        <td className="p-4"><span className="bg-gray-100 text-xs px-2 py-1 rounded">{u.role}</span></td>
                                                        <td className="p-4">
                                                            <span className={`text-xs px-2 py-1 rounded font-bold uppercase ${u.status === 'banned' ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-600'
                                                                }`}>{u.status || 'Active'}</span>
                                                        </td>
                                                        <td className="p-4">
                                                            {u.status !== 'banned' ? (
                                                                <button onClick={() => handleUserAction(u._id, 'ban')} className="text-red-500 text-sm font-bold hover:underline">Ban User</button>
                                                            ) : (
                                                                <button onClick={() => handleUserAction(u._id, 'activate')} className="text-green-500 text-sm font-bold hover:underline">Activate</button>
                                                            )}
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            )}

                            {/* TURF MANAGEMENT TAB */}
                            {activeTab === 'turfs' && (
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left">
                                        <thead className="text-xs font-bold text-gray-400 uppercase border-b">
                                            <tr>
                                                <th className="p-4">Turf Name</th>
                                                <th className="p-4">Owner</th>
                                                <th className="p-4">Status</th>
                                                <th className="p-4">Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y">
                                            {turfsList.map((turf) => (
                                                <tr key={turf._id}>
                                                    <td className="p-4 font-medium">{turf.name}</td>
                                                    <td className="p-4 text-sm text-gray-500">{turf.owner?.name || 'Unknown'}</td>
                                                    <td className="p-4">
                                                        <div className="flex gap-2">
                                                            {turf.verified && <span className="bg-blue-100 text-blue-700 text-xs px-2 py-1 rounded font-bold">Verified</span>}
                                                            {turf.featured && <span className="bg-yellow-100 text-yellow-700 text-xs px-2 py-1 rounded font-bold">Featured</span>}
                                                            {!turf.isVisible && <span className="bg-gray-200 text-gray-600 text-xs px-2 py-1 rounded font-bold">Hidden</span>}
                                                        </div>
                                                    </td>
                                                    <td className="p-4 flex gap-2">
                                                        <button onClick={() => handleTurfAction(turf._id, 'verify')} className={`p-2 rounded hover:bg-gray-100 ${turf.verified ? 'text-blue-600' : 'text-gray-400'}`} title="Verify">
                                                            <CheckCircle className="w-5 h-5" />
                                                        </button>
                                                        <button onClick={() => handleTurfAction(turf._id, 'feature')} className={`p-2 rounded hover:bg-gray-100 ${turf.featured ? 'text-yellow-500' : 'text-gray-400'}`} title="Feature">
                                                            <ShieldAlert className="w-5 h-5" />
                                                        </button>
                                                        <button onClick={() => handleTurfAction(turf._id, 'hide')} className={`p-2 rounded hover:bg-gray-100 ${!turf.isVisible ? 'text-red-500' : 'text-gray-400'}`} title="Hide">
                                                            <XCircle className="w-5 h-5" />
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}

                            {/* FINANCE TAB */}
                            {activeTab === 'finance' && (
                                <div className="overflow-x-auto">
                                    <h3 className="font-bold text-lg mb-4 px-4">Pending Payouts</h3>
                                    <table className="w-full text-left">
                                        <thead className="text-xs font-bold text-gray-400 uppercase border-b">
                                            <tr>
                                                <th className="p-4">Date</th>
                                                <th className="p-4">Turf</th>
                                                <th className="p-4">Amount</th>
                                                <th className="p-4">Status</th>
                                                <th className="p-4">Action</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y">
                                            {financeList.map((booking) => (
                                                <tr key={booking._id}>
                                                    <td className="p-4 text-sm">{booking.date}</td>
                                                    <td className="p-4 font-medium">{booking.turf?.name}</td>
                                                    <td className="p-4 font-bold text-green-600">₹{booking.totalPrice - (booking.convenienceFee || 0)}</td>
                                                    <td className="p-4"><span className="bg-yellow-50 text-yellow-600 text-xs px-2 py-1 rounded font-bold uppercase">Pending</span></td>
                                                    <td className="p-4">
                                                        <Button className="py-1 px-3 text-sm h-auto" onClick={() => handlePayout(booking._id)}>Mark Paid</Button>
                                                    </td>
                                                </tr>
                                            ))}
                                            {financeList.length === 0 && (
                                                <tr><td colSpan="5" className="p-6 text-center text-gray-400">No pending payouts</td></tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            )}

                            {/* MODERATION TAB */}
                            {activeTab === 'moderation' && (
                                <div className="max-w-xl">
                                    <h3 className="font-bold text-lg mb-4">Global Announcement</h3>
                                    <div className="bg-gray-50 p-6 rounded-2xl mb-8">
                                        <label className="block text-sm font-bold text-gray-700 mb-2">Set Banner Message</label>
                                        <div className="flex gap-2">
                                            <input
                                                type="text"
                                                value={announcement}
                                                onChange={(e) => setAnnouncement(e.target.value)}
                                                placeholder="e.g. Server maintenance at midnight..."
                                                className="flex-1 p-3 border rounded-xl outline-none focus:border-primary"
                                            />
                                            <Button onClick={postAnnouncement}>Post</Button>
                                        </div>
                                    </div>

                                    {activeAnnouncement && activeAnnouncement.isActive && (
                                        <div className="bg-blue-50 border border-blue-200 p-4 rounded-xl flex justify-between items-center">
                                            <div className="flex items-start gap-3">
                                                <AlertTriangle className="text-blue-500 w-5 h-5 mt-0.5" />
                                                <div>
                                                    <p className="text-sm font-bold text-blue-800">Current Active Announcement:</p>
                                                    <p className="text-blue-600">{activeAnnouncement.message}</p>
                                                </div>
                                            </div>
                                            <button onClick={deleteAnnouncement} className="text-red-500 hover:bg-red-50 p-2 rounded">
                                                <XCircle className="w-5 h-5" />
                                            </button>
                                        </div>
                                    )}
                                </div>
                            )}
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
