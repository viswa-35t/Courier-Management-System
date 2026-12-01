import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Search,
  Package,
  User,
  MapPin,
  Calendar,
  AlertCircle,
} from 'lucide-react';
import { trackParcelById } from '../services/api';
import StatusBadge from '../components/StatusBadge';
import TrackingTimeline from '../components/TrackingTimeline';

export default function TrackParcelPage({ isInsideAdmin = false }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get('id') || '';

  const [trackingId, setTrackingId] = useState(initialQuery);
  const [parcel, setParcel] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function searchParcel(idToSearch) {
    const cleaned = idToSearch.trim();
    if (!cleaned) {
      setError('Please enter a valid Tracking ID (for example: CMS-2026-123456).');
      setParcel(null);
      return;
    }

    try {
      setLoading(true);
      setError('');
      const data = await trackParcelById(cleaned);
      setParcel(data.parcel);
    } catch (err) {
      setParcel(null);
      setError(err.message || 'Parcel not found.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const urlId = searchParams.get('id');
    if (urlId) {
      setTrackingId(urlId);
      searchParcel(urlId);
    }
  }, [searchParams]);

  function handleSubmit(e) {
    e.preventDefault();
    const cleaned = trackingId.trim().toUpperCase();
    if (!cleaned) {
      setError('Please enter a Tracking ID to search.');
      setParcel(null);
      return;
    }
    setSearchParams({ id: cleaned });
    searchParcel(cleaned);
  }

  return (
    <div className={isInsideAdmin ? '' : 'track-page-container'}>
      <div className="track-hero">
        <h1>Track Your Parcel</h1>
        <p>
          Enter your unique Tracking ID to view real-time delivery status, route
          information, and full shipment progress.
        </p>

        <form onSubmit={handleSubmit} className="track-search-form">
          <input
            type="text"
            className="track-search-input"
            placeholder="Enter Tracking ID (e.g. CMS-2026-482910)"
            value={trackingId}
            onChange={(e) => setTrackingId(e.target.value)}
            aria-label="Tracking ID"
          />
          <button
            type="submit"
            className="btn btn-secondary"
            style={{ padding: '13px 22px', fontWeight: 700 }}
            disabled={loading}
          >
            <Search size={18} />
            {loading ? 'Searching...' : 'Track Now'}
          </button>
        </form>
      </div>

      {error && (
        <div className="alert alert-error" role="alert">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {parcel && (
        <div className="card">
          <div className="card-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
              <Package size={20} color="var(--blue-700)" />
              <span style={{ fontWeight: 700, color: 'var(--blue-950)' }}>
                Shipment Summary
              </span>
              <span className="tracking-code">{parcel.trackingId}</span>
            </div>
            <StatusBadge status={parcel.status} />
          </div>

          <div className="card-body">
            <div className="parcel-details-grid">
              <div className="info-block">
                <div className="info-block-title">
                  <User size={14} />
                  Sender Details
                </div>
                <div className="info-row">
                  <span>Name: </span>
                  <strong>{parcel.senderName}</strong>
                </div>
                <div className="info-row">
                  <span>Phone: </span>
                  {parcel.senderPhone}
                </div>
                <div className="info-row">
                  <span>Pickup Address: </span>
                  {parcel.pickupAddress}
                </div>
              </div>

              <div className="info-block">
                <div className="info-block-title">
                  <MapPin size={14} />
                  Receiver Details
                </div>
                <div className="info-row">
                  <span>Name: </span>
                  <strong>{parcel.receiverName}</strong>
                </div>
                <div className="info-row">
                  <span>Phone: </span>
                  {parcel.receiverPhone}
                </div>
                <div className="info-row">
                  <span>Delivery Address: </span>
                  {parcel.deliveryAddress}
                </div>
              </div>
            </div>

            <div
              className="alert alert-info"
              style={{ justifyContent: 'space-between', flexWrap: 'wrap' }}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                <Calendar size={16} />
                Scheduled Pickup Date:{' '}
                <strong>{new Date(parcel.pickupDate).toLocaleDateString()}</strong>
              </span>
              <span>
                Booked On:{' '}
                <strong>{new Date(parcel.createdAt).toLocaleString()}</strong>
              </span>
            </div>

            <TrackingTimeline parcel={parcel} />
          </div>
        </div>
      )}

      {!parcel && !error && !loading && (
        <div className="card">
          <div className="empty-state">
            <Search size={36} />
            <p style={{ fontWeight: 700, color: 'var(--blue-950)', marginBottom: '4px' }}>
              Ready to Track a Shipment
            </p>
            <p style={{ fontSize: '0.9rem' }}>
              Enter the Tracking ID generated during parcel booking above to view live
              delivery progress from MongoDB.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
