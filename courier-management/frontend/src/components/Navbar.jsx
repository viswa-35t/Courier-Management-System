import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Package, Search, ShieldCheck, LayoutDashboard } from 'lucide-react';

export default function Navbar({ isAuthenticated }) {
  const location = useLocation();

  return (
    <header className="public-header">
      <div className="public-header-inner">
        <Link to="/" className="brand-logo">
          <span className="brand-icon">
            <Package size={22} />
          </span>
          <span>
            SwiftTrack
            <span className="brand-subtitle">Courier Management</span>
          </span>
        </Link>

        <nav className="public-nav-links">
          <Link
            to="/track"
            className={`nav-link-btn ${
              location.pathname === '/' || location.pathname === '/track' ? 'active' : ''
            }`}
          >
            <Search size={17} />
            Track Parcel
          </Link>

          {isAuthenticated ? (
            <Link to="/admin/dashboard" className="btn btn-primary btn-sm">
              <LayoutDashboard size={16} />
              Admin Dashboard
            </Link>
          ) : (
            <Link
              to="/login"
              className={`btn btn-sm ${
                location.pathname === '/login' ? 'btn-primary' : 'btn-secondary'
              }`}
            >
              <ShieldCheck size={16} />
              Admin Login
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
