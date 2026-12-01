import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  PackagePlus,
  CalendarClock,
  Truck,
  Search,
  LogOut,
  Package,
  X,
} from 'lucide-react';

export default function Sidebar({ isOpen, onClose, onLogout }) {
  const navItems = [
    { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/admin/book', label: 'Book Parcel', icon: PackagePlus },
    { to: '/admin/pickups', label: 'Pickup Scheduling', icon: CalendarClock },
    { to: '/admin/deliveries', label: 'Delivery Management', icon: Truck },
    { to: '/admin/track', label: 'Track Parcel', icon: Search },
  ];

  return (
    <>
      <div
        className={`sidebar-overlay ${isOpen ? 'open' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
        <div>
          <div className="sidebar-header">
            <div className="sidebar-brand">
              <span className="brand-icon">
                <Package size={21} />
              </span>
              <div>
                <div className="sidebar-brand-title">SwiftTrack</div>
                <div className="sidebar-brand-tag">Admin Control Panel</div>
              </div>
            </div>

            <button
              type="button"
              className="sidebar-close-btn"
              onClick={onClose}
              aria-label="Close sidebar"
            >
              <X size={20} />
            </button>
          </div>

          <nav className="sidebar-nav">
            <div className="sidebar-section-label">Operations</div>
            {navItems.map((item) => {
              const IconComponent = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `sidebar-link ${isActive ? 'active' : ''}`
                  }
                >
                  <IconComponent size={19} />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div className="sidebar-footer">
          <button
            type="button"
            className="sidebar-logout-btn"
            onClick={onLogout}
          >
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
}
