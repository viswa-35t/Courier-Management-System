import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  PackagePlus,
  CheckCircle2,
  AlertCircle,
  Copy,
  Search,
} from 'lucide-react';
import { bookParcel } from '../services/api';

const INITIAL_FORM = {
  senderName: '',
  senderPhone: '',
  receiverName: '',
  receiverPhone: '',
  pickupAddress: '',
  deliveryAddress: '',
  pickupDate: new Date().toISOString().split('T')[0],
  createPickupSchedule: true,
};

export default function BookParcelPage() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [bookedParcel, setBookedParcel] = useState(null);
  const [copied, setCopied] = useState(false);

  function handleChange(e) {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  }

  function validateForm() {
    const requiredFields = [
      ['senderName', 'Sender Name'],
      ['senderPhone', 'Sender Phone Number'],
      ['receiverName', 'Receiver Name'],
      ['receiverPhone', 'Receiver Phone Number'],
      ['pickupAddress', 'Pickup Address'],
      ['deliveryAddress', 'Delivery Address'],
      ['pickupDate', 'Pickup Date'],
    ];

    for (const [key, label] of requiredFields) {
      if (!String(formData[key] || '').trim()) {
        return `${label} is required.`;
      }
    }

    const phonePattern = /^[0-9+\-\s()]{7,20}$/;
    if (!phonePattern.test(formData.senderPhone.trim())) {
      return 'Please enter a valid Sender Phone Number (7–20 digits).';
    }
    if (!phonePattern.test(formData.receiverPhone.trim())) {
      return 'Please enter a valid Receiver Phone Number (7–20 digits).';
    }

    return '';
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setCopied(false);

    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    try {
      setLoading(true);
      const data = await bookParcel(formData);
      setBookedParcel(data.parcel);
      setFormData({
        ...INITIAL_FORM,
        pickupDate: new Date().toISOString().split('T')[0],
      });
    } catch (err) {
      setError(err.message || 'Failed to book parcel.');
    } finally {
      setLoading(false);
    }
  }

  async function copyTrackingId() {
    if (!bookedParcel?.trackingId) return;
    try {
      await navigator.clipboard.writeText(bookedParcel.trackingId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Book a New Parcel</h1>
          <p className="page-subtitle">
            Register a courier shipment and automatically generate a unique Tracking ID.
          </p>
        </div>
      </div>

      {bookedParcel && (
        <div className="booking-success-card" role="status">
          <div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                color: 'var(--success-text)',
                fontWeight: 700,
                marginBottom: '6px',
              }}
            >
              <CheckCircle2 size={20} />
              Parcel Booked Successfully!
            </div>
            <p style={{ fontSize: '0.92rem', color: 'var(--text-secondary)' }}>
              Generated Tracking ID:{' '}
              <span className="tracking-code">{bookedParcel.trackingId}</span>
            </p>
          </div>

          <div className="toolbar-row">
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={copyTrackingId}
            >
              <Copy size={15} />
              {copied ? 'Copied!' : 'Copy ID'}
            </button>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() =>
                navigate(
                  `/admin/track?id=${encodeURIComponent(bookedParcel.trackingId)}`
                )
              }
            >
              <Search size={15} />
              Track Parcel
            </button>
          </div>
        </div>
      )}

      <div className="card">
        <div className="card-header">
          <h2 className="card-title">
            <PackagePlus size={18} />
            Parcel Booking Form
          </h2>
        </div>

        <div className="card-body">
          {error && (
            <div className="alert alert-error" role="alert">
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <div className="form-grid">
              <div className="form-group">
                <label htmlFor="senderName" className="form-label">
                  Sender Name *
                </label>
                <input
                  id="senderName"
                  name="senderName"
                  type="text"
                  className="form-control"
                  placeholder="e.g. Rahul Sharma"
                  value={formData.senderName}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="senderPhone" className="form-label">
                  Sender Phone Number *
                </label>
                <input
                  id="senderPhone"
                  name="senderPhone"
                  type="tel"
                  className="form-control"
                  placeholder="e.g. +91 9876543210"
                  value={formData.senderPhone}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="receiverName" className="form-label">
                  Receiver Name *
                </label>
                <input
                  id="receiverName"
                  name="receiverName"
                  type="text"
                  className="form-control"
                  placeholder="e.g. Priya Verma"
                  value={formData.receiverName}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="receiverPhone" className="form-label">
                  Receiver Phone Number *
                </label>
                <input
                  id="receiverPhone"
                  name="receiverPhone"
                  type="tel"
                  className="form-control"
                  placeholder="e.g. +91 9123456780"
                  value={formData.receiverPhone}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="pickupAddress" className="form-label">
                  Pickup Address *
                </label>
                <textarea
                  id="pickupAddress"
                  name="pickupAddress"
                  className="form-control"
                  placeholder="Full street address, city, and postal code"
                  value={formData.pickupAddress}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="deliveryAddress" className="form-label">
                  Delivery Address *
                </label>
                <textarea
                  id="deliveryAddress"
                  name="deliveryAddress"
                  className="form-control"
                  placeholder="Full destination address, city, and postal code"
                  value={formData.deliveryAddress}
                  onChange={handleChange}
                  required
                />
              </div>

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

              <div className="form-group" style={{ justifyContent: 'flex-end' }}>
                <label className="checkbox-row">
                  <input
                    type="checkbox"
                    name="createPickupSchedule"
                    checked={formData.createPickupSchedule}
                    onChange={handleChange}
                  />
                  <span>Also add to Pickup Schedules automatically</span>
                </label>
              </div>
            </div>

            <div className="form-actions">
              <button
                type="submit"
                className="btn btn-primary"
                disabled={loading}
              >
                <PackagePlus size={18} />
                {loading ? 'Booking Parcel...' : 'Confirm & Generate Tracking ID'}
              </button>
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => {
                  setFormData(INITIAL_FORM);
                  setError('');
                }}
              >
                Reset Form
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
