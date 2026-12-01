import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { getStoredToken } from '../services/api';

export default function ProtectedRoute({ isAuthenticated, isCheckingAuth, children }) {
  const location = useLocation();
  const hasToken = Boolean(getStoredToken());

  if (isCheckingAuth) {
    return (
      <div className="empty-state" style={{ paddingTop: '90px' }}>
        Verifying admin session...
      </div>
    );
  }

  if (!isAuthenticated || !hasToken) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
}
