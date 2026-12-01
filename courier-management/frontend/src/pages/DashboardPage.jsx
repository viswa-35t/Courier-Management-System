import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Package,
  Clock,
  Truck,
  CheckCircle2,
  PackagePlus,
  CalendarClock,
  RefreshCw,
  AlertCircle,
  Search,
} from 'lucide-react';
import { fetchDashboardStats } from '../services/api';
import StatusBadge from '../components/StatusBadge';

export default function DashboardPage() {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalParcels: 0,
    pendingParcels: 0,
    inTransitParcels: 0,
    deliveredParcels: 0,
  });
  const [recentParcels, setRecentParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function loadDashboard() {
    try {
      setLoading(true);
      setError('');
      const data = await fetchDashboardStats();
      setStats(data.stats);
      setRecentParcels(data.recentParcels || []);
    } catch (err) {
      setError(err.message || 'Failed to load dashboard data.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDashboard();
  }, []);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Admin Dashboard</h1>
          <p className="page-subtitle">
            Live courier statistics and recent shipments directly from MongoDB.
          </p>
        </div>

        <div className="toolbar-row">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={loadDashboard}
            disabled={loading}
          >
            <RefreshCw size={16} />
            {loading ? 'Refreshing...' : 'Refresh'}
          </button>
          <Link to="/admin/book" className="btn btn-primary">
            <PackagePlus size={16} />
            Book Parcel
          </Link>
        </div>
      </div>

      {error && (
        <div className="alert alert-error">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      <div className="stats-grid">
        <div className="stat-card">
          <div>
            <div className="stat-label">Total Parcels</div>
            <div className="stat-value">{loading ? '—' : stats.totalParcels}</div>
          </div>
          <div className="stat-icon blue">
            <Package size={24} />
          </div>
        </div>

        <div className="stat-card">
          <div>
            <div className="stat-label">Pending Parcels</div>
            <div className="stat-value">{loading ? '—' : stats.pendingParcels}</div>
          </div>
          <div className="stat-icon amber">
            <Clock size={24} />
          </div>
        </div>

        <div className="stat-card">
          <div>
            <div className="stat-label">In Transit Parcels</div>
            <div className="stat-value">{loading ? '—' : stats.inTransitParcels}</div>
          </div>
          <div className="stat-icon sky">
            <Truck size={24} />
          </div>
        </div>

        <div className="stat-card">
          <div>
            <div className="stat-label">Delivered Parcels</div>
            <div className="stat-value">{loading ? '—' : stats.deliveredParcels}</div>
          </div>
          <div className="stat-icon green">
            <CheckCircle2 size={24} />
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h2 className="card-title">
            <Package size={18} />
            Recent Parcel Details
          </h2>
          <div className="toolbar-row">
            <Link to="/admin/pickups" className="btn btn-outline btn-sm">
              <CalendarClock size={15} />
              Pickups
            </Link>
            <Link to="/admin/deliveries" className="btn btn-secondary btn-sm">
              <Truck size={15} />
              Manage All
            </Link>
          </div>
        </div>

        {loading ? (
          <div className="empty-state">Loading recent parcels from database...</div>
        ) : recentParcels.length === 0 ? (
          <div className="empty-state">
            <Package size={36} />
            <p style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
              No parcels booked yet
            </p>
            <p style={{ fontSize: '0.88rem', marginBottom: '16px' }}>
              Create your first parcel booking to see live statistics here.
            </p>
            <Link to="/admin/book" className="btn btn-primary btn-sm">
              <PackagePlus size={15} />
              Book First Parcel
            </Link>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Tracking ID</th>
                  <th>Sender</th>
                  <th>Receiver</th>
                  <th>Pickup Date</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {recentParcels.map((parcel) => (
                  <tr key={parcel._id}>
                    <td>
                      <span className="tracking-code">{parcel.trackingId}</span>
                    </td>
                    <td>
                      <strong>{parcel.senderName}</strong>
                      <span className="cell-subtext">{parcel.senderPhone}</span>
                    </td>
                    <td>
                      <strong>{parcel.receiverName}</strong>
                      <span className="cell-subtext">{parcel.receiverPhone}</span>
                    </td>
                    <td>{new Date(parcel.pickupDate).toLocaleDateString()}</td>
                    <td>
                      <StatusBadge status={parcel.status} />
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() =>
                          navigate(`/admin/track?id=${encodeURIComponent(parcel.trackingId)}`)
                        }
                      >
                        <Search size={14} />
                        Track
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
