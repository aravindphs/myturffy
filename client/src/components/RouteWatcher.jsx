import { useEffect, useContext } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const RouteWatcher = () => {
    const { user, loading } = useContext(AuthContext);
    const location = useLocation();
    const navigate = useNavigate();

    useEffect(() => {
        if (!loading && user) {
            // Check if profile is incomplete
            // Note: We check 'phone' as key indicator. Adjust if needed.
            // Also ensure we don't redirect if already on onboarding
            if ((!user.phone || user.phone === '') && location.pathname !== '/onboarding') {
                // Prevent redirect loop - only redirect if logged in and missing data
                navigate('/onboarding');
            }
        }
    }, [user, loading, location, navigate]);

    return null;
};

export default RouteWatcher;
