const mongoose = require('mongoose');

const PICKUP_STATUSES = ['Scheduled', 'Completed', 'Cancelled'];

const pickupScheduleSchema = new mongoose.Schema(
  {
    parcel: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Parcel',
      default: null,
    },
    trackingId: {
      type: String,
      trim: true,
      uppercase: true,
      default: '',
    },
    customerName: {
      type: String,
      required: [true, 'Customer name is required'],
      trim: true,
    },
    customerPhone: {
      type: String,
      required: [true, 'Customer phone number is required'],
      trim: true,
    },
    pickupAddress: {
      type: String,
      required: [true, 'Pickup address is required'],
      trim: true,
    },
    pickupDate: {
      type: Date,
      required: [true, 'Pickup date is required'],
    },
    timeSlot: {
      type: String,
      enum: [
        '09:00 AM - 12:00 PM',
        '12:00 PM - 04:00 PM',
        '04:00 PM - 08:00 PM',
      ],
      default: '09:00 AM - 12:00 PM',
    },
    notes: {
      type: String,
      trim: true,
      default: '',
    },
    status: {
      type: String,
      enum: PICKUP_STATUSES,
      default: 'Scheduled',
    },
    scheduledBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('PickupSchedule', pickupScheduleSchema);
module.exports.PICKUP_STATUSES = PICKUP_STATUSES;
