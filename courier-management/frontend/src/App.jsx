import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate, Outlet, useNavigate } from 'react-router-dom';
import { Menu } from 'lucide-react';
import './App.css';

import {
  getStoredToken,
  getStoredUser,
  fetchCurrentAdmin,
  clearAuthSession,
} from './services/api';

import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import ProtectedRoute from './components/ProtectedRoute';

import TrackParcelPage from './pages/TrackParcelPage';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import BookParcelPage from './pages/BookParcelPage';
import PickupSchedulingPage from './pages/PickupSchedulingPage';
import DeliveryManagementPage from './pages/DeliveryManagementPage';

function PublicLayout({ isAuthenticated }) {
  return (
    <div>
      <Navbar isAuthenticated={isAuthenticated} />
      <main>
        <Outlet />
      </main>
    </div>
  );
}

function AdminLayout({ user, onLogout }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const initials = (user?.name || 'Admin')
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="admin-layout">
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onLogout={onLogout}
      />

      <div className="admin-main">
        <header className="admin-topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation menu"
            >
              <Menu size={20} />
            </button>
            <div className="topbar-title">Courier Operations Portal</div>
          </div>

          <div className="admin-user-pill">
            <span className="admin-avatar">{initials}</span>
            <div className="admin-user-meta">
              <div className="admin-user-name">{user?.name || 'Admin'}</div>
              <div className="admin-user-email">{user?.email}</div>
            </div>
          </div>
        </header>

        <main className="admin-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default function App() {
  const navigate = useNavigate();
  const [user, setUser] = useState(() => getStoredUser());
  const [isCheckingAuth, setIsCheckingAuth] = useState(() => Boolean(getStoredToken()));

  useEffect(() => {
    const token = getStoredToken();
    if (!token) {
      setIsCheckingAuth(false);
      return;
    }

    let cancelled = false;
    async function verifySession() {
      try {
        const data = await fetchCurrentAdmin();
        if (!cancelled) {
          setUser(data.user);
        }
      } catch {
        if (!cancelled) {
          clearAuthSession();
          setUser(null);
        }
      } finally {
        if (!cancelled) {
          setIsCheckingAuth(false);
        }
      }
    }

    verifySession();
    return () => {
      cancelled = true;
    };
  }, []);

  function handleLoginSuccess(loggedInUser) {
    setUser(loggedInUser);
  }

  function handleLogout() {
    clearAuthSession();
    setUser(null);
    navigate('/login', { replace: true });
  }

  const isAuthenticated = Boolean(user && getStoredToken());

  return (
    <Routes>
      {/* Public Routes */}
      <Route element={<PublicLayout isAuthenticated={isAuthenticated} />}>
        <Route path="/" element={<TrackParcelPage />} />
        <Route path="/track" element={<TrackParcelPage />} />
        <Route
          path="/login"
          element={
            <LoginPage
              isAuthenticated={isAuthenticated}
              onLoginSuccess={handleLoginSuccess}
            />
          }
        />
      </Route>

      {/* Protected Admin Routes */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute
            isAuthenticated={isAuthenticated}
            isCheckingAuth={isCheckingAuth}
          >
            <AdminLayout user={user} onLogout={handleLogout} />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/admin/dashboard" replace />} />
        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="book" element={<BookParcelPage />} />
        <Route path="pickups" element={<PickupSchedulingPage />} />
        <Route path="deliveries" element={<DeliveryManagementPage />} />
        <Route path="track" element={<TrackParcelPage isInsideAdmin />} />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
