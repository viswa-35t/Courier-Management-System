import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Truck,
  Search,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Save,
} from 'lucide-react';
import { fetchParcels, updateParcelStatus } from '../services/api';
import StatusBadge from '../components/StatusBadge';

const PARCEL_STATUSES = [
  'Booked',
  'Picked Up',
  'In Transit',
  'Out for Delivery',
  'Delivered',
  'Cancelled',
];

export default function DeliveryManagementPage() {
  const navigate = useNavigate();
  const [parcels, setParcels] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  // Stores pending status & hub location edits per parcel ID
  const [statusDrafts, setStatusDrafts] = useState({});
  const [locationDrafts, setLocationDrafts] = useState({});

  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  async function loadParcels(activeStatus = statusFilter, activeSearch = searchQuery) {
    try {
      setLoading(true);
      setError('');
      const data = await fetchParcels({
        status: activeStatus,
        search: activeSearch,
      });
      const list = data.parcels || [];
      setParcels(list);

      const nextStatusDrafts = {};
      list.forEach((p) => {
        nextStatusDrafts[p._id] = p.status;
      });
      setStatusDrafts(nextStatusDrafts);
    } catch (err) {
      setError(err.message || 'Failed to load parcels.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadParcels(statusFilter, searchQuery);
  }, [statusFilter]);

  function handleSearchSubmit(e) {
    e.preventDefault();
    loadParcels(statusFilter, searchQuery);
  }

  async function handleUpdateStatus(parcel) {
    const selectedStatus = statusDrafts[parcel._id] || parcel.status;
    const hubLocation = locationDrafts[parcel._id] || '';

    try {
      setSavingId(parcel._id);
      setError('');
      setSuccess('');

      const data = await updateParcelStatus(parcel._id, {
        status: selectedStatus,
        location: hubLocation.trim() || undefined,
      });

      setParcels((prev) =>
        prev.map((item) => (item._id === parcel._id ? data.parcel : item))
      );
      setLocationDrafts((prev) => ({ ...prev, [parcel._id]: '' }));
      setSuccess(data.message);
    } catch (err) {
      setError(err.message || 'Failed to update parcel delivery status.');
    } finally {
      setSavingId('');
    }
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Delivery Management</h1>
          <p className="page-subtitle">
            Update parcel delivery statuses and record shipment checkpoints in MongoDB.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => loadParcels(statusFilter, searchQuery)}
          disabled={loading}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="alert alert-error" role="alert">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="alert alert-success" role="status">
          <CheckCircle2 size={18} />
          <span>{success}</span>
        </div>
      )}

      <div className="card">
        <div className="card-header">
          <form
            onSubmit={handleSearchSubmit}
            className="toolbar-row"
            style={{ width: '100%' }}
          >
            <div className="search-input-box">
              <Search size={16} />
              <input
                type="text"
                className="form-control"
                placeholder="Search by Tracking ID, sender, receiver, or phone..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <select
              className="form-control"
              style={{ width: 'auto', minWidth: '175px' }}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter by status"
            >
              <option value="All">All Statuses</option>
              {PARCEL_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>

            <button type="submit" className="btn btn-primary btn-sm">
              Search
            </button>
          </form>
        </div>

        {loading ? (
          <div className="empty-state">Loading parcels...</div>
        ) : parcels.length === 0 ? (
          <div className="empty-state">
            <Truck size={36} />
            <p style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
              No matching parcels found
            </p>
            <p style={{ fontSize: '0.88rem' }}>
              Try clearing your search filter or book a new parcel.
            </p>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Tracking ID</th>
                  <th>Sender / Receiver</th>
                  <th>Destination</th>
                  <th>Current Status</th>
                  <th>Update Delivery Status</th>
                </tr>
              </thead>
              <tbody>
                {parcels.map((parcel) => (
                  <tr key={parcel._id}>
                    <td>
                      <button
                        type="button"
                        className="tracking-code"
                        style={{ border: 'none', cursor: 'pointer' }}
                        title="View Tracking Details"
                        onClick={() =>
                          navigate(
                            `/admin/track?id=${encodeURIComponent(parcel.trackingId)}`
                          )
                        }
                      >
                        {parcel.trackingId}
                      </button>
                      <span className="cell-subtext">
                        Pickup: {new Date(parcel.pickupDate).toLocaleDateString()}
                      </span>
                    </td>

                    <td>
                      <strong>{parcel.senderName}</strong>
                      <span className="cell-subtext">To: {parcel.receiverName}</span>
                    </td>

                    <td style={{ maxWidth: '210px' }}>
                      <div>{parcel.deliveryAddress}</div>
                      <span className="cell-subtext">{parcel.receiverPhone}</span>
                    </td>

                    <td>
                      <StatusBadge status={parcel.status} />
                    </td>

                    <td>
                      <div className="inline-status-editor">
                        <select
                          className="form-control"
                          style={{ width: '165px', padding: '7px 10px', fontSize: '0.86rem' }}
                          value={statusDrafts[parcel._id] || parcel.status}
                          onChange={(e) =>
                            setStatusDrafts((prev) => ({
                              ...prev,
                              [parcel._id]: e.target.value,
                            }))
                          }
                          aria-label={`Select status for ${parcel.trackingId}`}
                        >
                          {PARCEL_STATUSES.map((statusOption) => (
                            <option key={statusOption} value={statusOption}>
                              {statusOption}
                            </option>
                          ))}
                        </select>

                        <input
                          type="text"
                          className="form-control"
                          style={{ width: '140px', padding: '7px 10px', fontSize: '0.86rem' }}
                          placeholder="Hub / City (optional)"
                          value={locationDrafts[parcel._id] || ''}
                          onChange={(e) =>
                            setLocationDrafts((prev) => ({
                              ...prev,
                              [parcel._id]: e.target.value,
                            }))
                          }
                        />

                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          disabled={savingId === parcel._id}
                          onClick={() => handleUpdateStatus(parcel)}
                        >
                          <Save size={14} />
                          {savingId === parcel._id ? 'Saving...' : 'Update'}
                        </button>
                      </div>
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
