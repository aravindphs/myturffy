import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';

import TurfDetails from './pages/TurfDetails';

import Login from './pages/Login';
import Signup from './pages/Signup';
import VerifyOtp from './pages/VerifyOtp';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import Bookings from './pages/Bookings';
import Profile from './pages/Profile';
import OwnerDashboard from './pages/OwnerDashboard';
import OfflineBooking from './pages/OfflineBooking';
import VenueBookings from './pages/VenueBookings';
import Favorites from './pages/Favorites';
import BecomeOwner from './pages/BecomeOwner';
import AdminDashboard from './admin/AdminDashboard'; // New location for admin

import { AuthProvider } from './context/AuthContext';

import AnnouncementBanner from './components/AnnouncementBanner';
import Onboarding from './pages/Onboarding';
import RouteWatcher from './components/RouteWatcher';

function App() {
  return (
    <AuthProvider>
      <Router>
        <AnnouncementBanner />
        <RouteWatcher />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/onboarding" element={<Onboarding />} />
          <Route path="/explore" element={<Home />} />
          <Route path="/turf/:id" element={<TurfDetails />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/verify-otp" element={<VerifyOtp />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/bookings" element={<Bookings />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/owner-dashboard" element={<OwnerDashboard />} />
          <Route path="/offline-booking" element={<OfflineBooking />} />
          <Route path="/venue-bookings" element={<VenueBookings />} />
          <Route path="/favorites" element={<Favorites />} />
          <Route path="/become-owner" element={<BecomeOwner />} />
          <Route path="/admin-dashboard" element={<AdminDashboard />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
