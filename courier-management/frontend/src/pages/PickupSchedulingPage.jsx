import React, { useState, useEffect } from 'react';
import {
  CalendarClock,
  CheckCircle2,
  AlertCircle,
  Check,
  X,
  RefreshCw,
} from 'lucide-react';
import {
  fetchPickups,
  fetchParcels,
  schedulePickup,
  updatePickupStatus,
} from '../services/api';
import StatusBadge from '../components/StatusBadge';

const INITIAL_FORM = {
  parcelId: '',
  customerName: '',
  customerPhone: '',
  pickupAddress: '',
  pickupDate: new Date().toISOString().split('T')[0],
  timeSlot: '09:00 AM - 12:00 PM',
  notes: '',
};

export default function PickupSchedulingPage() {
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [pickups, setPickups] = useState([]);
  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [updatingId, setUpdatingId] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  async function loadData() {
    try {
      setLoading(true);
      setError('');
      const [pickupsRes, parcelsRes] = await Promise.all([
        fetchPickups(),
        fetchParcels(),
      ]);
      setPickups(pickupsRes.pickups || []);
      setParcels(parcelsRes.parcels || []);
    } catch (err) {
      setError(err.message || 'Failed to load pickup schedules.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  function handleParcelSelect(e) {
    const selectedId = e.target.value;
    if (!selectedId) {
      setFormData((prev) => ({ ...prev, parcelId: '' }));
      return;
    }

    const found = parcels.find((p) => p._id === selectedId);
    if (found) {
      setFormData((prev) => ({
        ...prev,
        parcelId: found._id,
        customerName: found.senderName,
        customerPhone: found.senderPhone,
        pickupAddress: found.pickupAddress,
        pickupDate: found.pickupDate
          ? new Date(found.pickupDate).toISOString().split('T')[0]
          : prev.pickupDate,
      }));
    }
  }

  function handleChange(e) {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (
      !formData.customerName.trim() ||
      !formData.customerPhone.trim() ||
      !formData.pickupAddress.trim() ||
      !formData.pickupDate
    ) {
      setError('Customer name, phone number, pickup address, and pickup date are required.');
      return;
    }

    if (!/^[0-9+\-\s()]{7,20}$/.test(formData.customerPhone.trim())) {
      setError('Please enter a valid customer phone number.');
      return;
    }

    try {
      setSubmitting(true);
      const data = await schedulePickup(formData);
      setPickups((prev) => [data.pickup, ...prev]);
      setSuccess('Pickup scheduled and saved to MongoDB.');
      setFormData({
        ...INITIAL_FORM,
        pickupDate: new Date().toISOString().split('T')[0],
      });
    } catch (err) {
      setError(err.message || 'Failed to schedule pickup.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleStatusChange(pickupId, newStatus) {
    try {
      setUpdatingId(pickupId);
      setError('');
      setSuccess('');
      const data = await updatePickupStatus(pickupId, newStatus);
      setPickups((prev) =>
        prev.map((item) => (item._id === pickupId ? data.pickup : item))
      );
      setSuccess(data.message);
    } catch (err) {
      setError(err.message || 'Failed to update pickup status.');
    } finally {
      setUpdatingId('');
    }
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Pickup Scheduling</h1>
          <p className="page-subtitle">
            Schedule doorstep parcel pickups and manage upcoming collection slots.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-secondary"
          onClick={loadData}
          disabled={loading}
        >
          <RefreshCw size={16} />
          Refresh List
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

      <div className="two-col-grid">
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">
              <CalendarClock size={18} />
              Schedule a Pickup
            </h2>
          </div>

          <div className="card-body">
            <form onSubmit={handleSubmit} noValidate>
              <div className="form-group" style={{ marginBottom: '14px' }}>
                <label htmlFor="parcelId" className="form-label">
                  Link Existing Parcel (Optional)
                </label>
                <select
                  id="parcelId"
                  className="form-control"
                  value={formData.parcelId}
                  onChange={handleParcelSelect}
                >
                  <option value="">-- Standalone / New Pickup --</option>
                  {parcels.map((parcel) => (
                    <option key={parcel._id} value={parcel._id}>
                      {parcel.trackingId} ({parcel.senderName})
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group" style={{ marginBottom: '14px' }}>
                <label htmlFor="customerName" className="form-label">
                  Customer Name *
                </label>
                <input
                  id="customerName"
                  name="customerName"
                  type="text"
                  className="form-control"
                  placeholder="Sender or customer name"
                  value={formData.customerName}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group" style={{ marginBottom: '14px' }}>
                <label htmlFor="customerPhone" className="form-label">
                  Customer Phone *
                </label>
                <input
                  id="customerPhone"
                  name="customerPhone"
                  type="tel"
                  className="form-control"
                  placeholder="+91 9876543210"
                  value={formData.customerPhone}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group" style={{ marginBottom: '14px' }}>
                <label htmlFor="pickupAddress" className="form-label">
                  Pickup Address *
                </label>
                <textarea
                  id="pickupAddress"
                  name="pickupAddress"
                  className="form-control"
                  placeholder="Complete pickup address"
                  value={formData.pickupAddress}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-grid" style={{ marginBottom: '14px' }}>
                <div className="form-group">
                  <label htmlFor="pickupDate" className="form-label">
                    Pickup Date *
                  </label>
                  <input
                    id="pickupDate"
                    name="pickupDate"
                    type="date"
                    className="form-control"
                    value={formData.pickupDate}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="timeSlot" className="form-label">
                    Time Slot
                  </label>
                  <select
                    id="timeSlot"
                    name="timeSlot"
                    className="form-control"
                    value={formData.timeSlot}
                    onChange={handleChange}
                  >
                    <option value="09:00 AM - 12:00 PM">09:00 AM - 12:00 PM</option>
                    <option value="12:00 PM - 04:00 PM">12:00 PM - 04:00 PM</option>
                    <option value="04:00 PM - 08:00 PM">04:00 PM - 08:00 PM</option>
                  </select>
                </div>
              </div>

              <div className="form-group" style={{ marginBottom: '18px' }}>
                <label htmlFor="notes" className="form-label">
                  Pickup Notes (Optional)
                </label>
                <input
                  id="notes"
                  name="notes"
                  type="text"
                  className="form-control"
                  placeholder="e.g. Gate code, fragile item, call on arrival"
                  value={formData.notes}
                  onChange={handleChange}
                />
              </div>

              <button
                type="submit"
                className="btn btn-primary"
                style={{ width: '100%' }}
                disabled={submitting}
              >
                <CalendarClock size={18} />
                {submitting ? 'Scheduling...' : 'Schedule Pickup'}
              </button>
            </form>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Scheduled Pickups ({pickups.length})</h2>
          </div>

          {loading ? (
            <div className="empty-state">Loading scheduled pickups...</div>
          ) : pickups.length === 0 ? (
            <div className="empty-state">
              <CalendarClock size={36} />
              <p style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                No pickups scheduled yet
              </p>
              <p style={{ fontSize: '0.88rem' }}>
                Use the form on the left to schedule your first parcel pickup.
              </p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Customer &amp; Tracking</th>
                    <th>Pickup Address</th>
                    <th>Date &amp; Slot</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {pickups.map((pickup) => (
                    <tr key={pickup._id}>
                      <td>
                        <strong>{pickup.customerName}</strong>
                        <span className="cell-subtext">{pickup.customerPhone}</span>
                        {pickup.trackingId && (
                          <span
                            className="tracking-code"
                            style={{ marginTop: '6px', fontSize: '0.78rem' }}
                          >
                            {pickup.trackingId}
                          </span>
                        )}
                      </td>
                      <td style={{ maxWidth: '220px' }}>
                        <div>{pickup.pickupAddress}</div>
                        {pickup.notes && (
                          <span className="cell-subtext">Note: {pickup.notes}</span>
                        )}
                      </td>
                      <td>
                        <strong>
                          {new Date(pickup.pickupDate).toLocaleDateString()}
                        </strong>
                        <span className="cell-subtext">{pickup.timeSlot}</span>
                      </td>
                      <td>
                        <StatusBadge status={pickup.status} />
                      </td>
                      <td>
                        {pickup.status === 'Scheduled' ? (
                          <div className="toolbar-row" style={{ gap: '6px' }}>
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              disabled={updatingId === pickup._id}
                              onClick={() =>
                                handleStatusChange(pickup._id, 'Completed')
                              }
                            >
                              <Check size={14} />
                              Complete
                            </button>
                            <button
                              type="button"
                              className="btn btn-danger-outline btn-sm"
                              disabled={updatingId === pickup._id}
                              onClick={() =>
                                handleStatusChange(pickup._id, 'Cancelled')
                              }
                            >
                              <X size={14} />
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <span className="cell-subtext">No pending action</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
