const express = require('express');
const PickupSchedule = require('../models/PickupSchedule');
const Parcel = require('../models/Parcel');
const { PICKUP_STATUSES } = require('../models/PickupSchedule');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// GET /api/pickups - Protected route to get all scheduled pickups
router.get('/', protect, async (req, res) => {
  try {
    const pickups = await PickupSchedule.find()
      .populate('parcel', 'trackingId status deliveryAddress')
      .sort({ pickupDate: 1, createdAt: -1 });

    return res.status(200).json({ pickups });
  } catch (error) {
    console.error('Get pickups error:', error);
    return res.status(500).json({ message: 'Failed to fetch scheduled pickups.' });
  }
});

// POST /api/pickups - Protected route to schedule a new pickup
router.post('/', protect, async (req, res) => {
  try {
    const {
      parcelId,
      trackingId,
      customerName,
      customerPhone,
      pickupAddress,
      pickupDate,
      timeSlot,
      notes,
    } = req.body;

    if (!customerName?.trim() || !customerPhone?.trim() || !pickupAddress?.trim() || !pickupDate) {
      return res.status(400).json({
        message: 'Customer name, phone number, pickup address, and pickup date are required.',
      });
    }

    if (!/^[0-9+\-\s()]{7,20}$/.test(customerPhone.trim())) {
      return res.status(400).json({
        message: 'Please provide a valid customer phone number.',
      });
    }

    const parsedDate = new Date(pickupDate);
    if (Number.isNaN(parsedDate.getTime())) {
      return res.status(400).json({
        message: 'Please provide a valid pickup date.',
      });
    }

    let linkedParcel = null;
    if (parcelId) {
      linkedParcel = await Parcel.findById(parcelId);
    } else if (trackingId && trackingId.trim()) {
      linkedParcel = await Parcel.findOne({ trackingId: trackingId.trim().toUpperCase() });
    }

    const pickup = await PickupSchedule.create({
      parcel: linkedParcel ? linkedParcel._id : null,
      trackingId: linkedParcel
        ? linkedParcel.trackingId
        : (trackingId ? trackingId.trim().toUpperCase() : ''),
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      pickupAddress: pickupAddress.trim(),
      pickupDate: parsedDate,
      timeSlot: timeSlot || '09:00 AM - 12:00 PM',
      notes: notes ? notes.trim() : '',
      status: 'Scheduled',
      scheduledBy: req.user._id,
    });

    const populatedPickup = await PickupSchedule.findById(pickup._id).populate(
      'parcel',
      'trackingId status deliveryAddress'
    );

    return res.status(201).json({
      message: 'Pickup scheduled successfully.',
      pickup: populatedPickup,
    });
  } catch (error) {
    console.error('Create pickup error:', error);
    return res.status(500).json({ message: 'Failed to schedule pickup.' });
  }
});

// PATCH /api/pickups/:id/status - Protected route to update a pickup status
router.patch('/:id/status', protect, async (req, res) => {
  try {
    const { status } = req.body;

    if (!status || !PICKUP_STATUSES.includes(status)) {
      return res.status(400).json({
        message: `Invalid pickup status. Allowed values: ${PICKUP_STATUSES.join(', ')}.`,
      });
    }

    const pickup = await PickupSchedule.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    ).populate('parcel', 'trackingId status deliveryAddress');

    if (!pickup) {
      return res.status(404).json({ message: 'Pickup schedule not found.' });
    }

    return res.status(200).json({
      message: `Pickup marked as "${status}".`,
      pickup,
    });
  } catch (error) {
    console.error('Update pickup status error:', error);
    return res.status(500).json({ message: 'Failed to update pickup status.' });
  }
});

module.exports = router;
