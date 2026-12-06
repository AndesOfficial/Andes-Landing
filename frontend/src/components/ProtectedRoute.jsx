import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import LinkPhoneGate from './LinkPhoneGate';

const ProtectedRoute = ({ children }) => {
    const { currentUser, loading } = useAuth();
    const location = useLocation();

    if (loading) {
        return (
            <div className="flex justify-center items-center h-screen bg-gray-50">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-brand"></div>
            </div>
        );
    }

    if (!currentUser) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    // Prompt legacy web Email/Google customers to link/merge +91 Phone on next login.
    // Staff / B2B / Rider accounts (@andes.co.in, etc.) bypass this gate.
    if (currentUser.needsPhoneLink && !location.pathname.startsWith('/team')) {
        return <LinkPhoneGate />;
    }

    return children;
};

export default ProtectedRoute;
