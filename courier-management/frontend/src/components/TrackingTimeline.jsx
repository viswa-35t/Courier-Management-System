import React from 'react';
import { Check, XCircle, MapPin, Clock } from 'lucide-react';
import StatusBadge from './StatusBadge';

const JOURNEY_STEPS = [
  'Booked',
  'Picked Up',
  'In Transit',
  'Out for Delivery',
  'Delivered',
];

export default function TrackingTimeline({ parcel }) {
  if (!parcel) return null;

  const isCancelled = parcel.status === 'Cancelled';
  const currentStepIndex = JOURNEY_STEPS.indexOf(parcel.status);
  const sortedHistory = [...(parcel.trackingHistory || [])].reverse();

  return (
    <div>
      {isCancelled ? (
        <div className="alert alert-error" style={{ marginTop: '12px' }}>
          <XCircle size={18} />
          <span>This parcel shipment has been cancelled.</span>
        </div>
      ) : (
        <div className="stepper-container" aria-label="Parcel delivery progress">
          {JOURNEY_STEPS.map((step, index) => {
            const isCompleted = index < currentStepIndex || parcel.status === 'Delivered';
            const isCurrent = index === currentStepIndex && parcel.status !== 'Delivered';
            return (
              <div
                key={step}
                className={`stepper-step ${isCompleted ? 'completed' : ''} ${
                  isCurrent ? 'current' : ''
                }`}
              >
                <div className="stepper-circle">
                  {isCompleted ? <Check size={16} /> : index + 1}
                </div>
                <div className="stepper-label">{step}</div>
              </div>
            );
          })}
        </div>
      )}

      <div style={{ marginTop: '24px' }}>
        <h3
          style={{
            fontSize: '0.98rem',
            fontWeight: 700,
            color: 'var(--blue-950)',
            marginBottom: '14px',
          }}
        >
          Shipment Journey &amp; Activity Log
        </h3>

        {sortedHistory.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            No tracking events recorded yet.
          </p>
        ) : (
          <div className="timeline-list">
            {sortedHistory.map((event, idx) => (
              <div key={`${event.status}-${idx}`} className="timeline-item">
                <span className="timeline-dot" />
                <div className="timeline-head">
                  <StatusBadge status={event.status} />
                  <span className="timeline-meta">
                    <Clock
                      size={12}
                      style={{ verticalAlign: 'middle', marginRight: '4px' }}
                    />
                    {new Date(event.updatedAt).toLocaleString()}
                  </span>
                </div>
                <p className="timeline-desc">{event.description}</p>
                {event.location && (
                  <p className="timeline-meta">
                    <MapPin
                      size={12}
                      style={{ verticalAlign: 'middle', marginRight: '4px' }}
                    />
                    {event.location}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
