const express = require('express');
const Parcel = require('../models/Parcel');
const PickupSchedule = require('../models/PickupSchedule');
const { PARCEL_STATUSES } = require('../models/Parcel');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

const DEFAULT_STATUS_DESCRIPTIONS = {
  Booked: 'Parcel booking confirmed and tracking ID generated.',
  'Picked Up': 'Parcel has been collected from the sender.',
  'In Transit': 'Parcel is in transit to the destination hub.',
  'Out for Delivery': 'Courier partner is out for delivery to the receiver.',
  Delivered: 'Parcel successfully delivered to the receiver.',
  Cancelled: 'Parcel delivery has been cancelled.',
};

/**
 * Generates a unique tracking ID in the format CMS-YYYY-XXXXXX.
 */
async function generateUniqueTrackingId() {
  const year = new Date().getFullYear();
  for (let attempt = 0; attempt < 10; attempt += 1) {
    const randomDigits = Math.floor(100000 + Math.random() * 900000);
    const candidate = `CMS-${year}-${randomDigits}`;
    const exists = await Parcel.exists({ trackingId: candidate });
    if (!exists) {
      return candidate;
    }
  }
  return `CMS-${year}-${Date.now().toString().slice(-6)}`;
}

function isValidPhone(phone) {
  return /^[0-9+\-\s()]{7,20}$/.test(String(phone || '').trim());
}

// GET /api/parcels/track/:trackingId - Public route to track a parcel by Tracking ID
router.get('/track/:trackingId', async (req, res) => {
  try {
    const trackingId = req.params.trackingId.trim().toUpperCase();
    if (!trackingId) {
      return res.status(400).json({ message: 'Tracking ID is required.' });
    }

    const parcel = await Parcel.findOne({ trackingId });
    if (!parcel) {
      return res.status(404).json({
        message: `No parcel found with Tracking ID "${trackingId}". Please check the ID and try again.`,
      });
    }

    return res.status(200).json({ parcel });
  } catch (error) {
    console.error('Track parcel error:', error);
    return res.status(500).json({ message: 'Failed to retrieve parcel tracking details.' });
  }
});

// GET /api/parcels/stats - Protected route for live Admin Dashboard statistics
router.get('/stats', protect, async (req, res) => {
  try {
    const [
      totalParcels,
      pendingParcels,
      inTransitParcels,
      deliveredParcels,
      cancelledParcels,
      recentParcels,
    ] = await Promise.all([
      Parcel.countDocuments(),
      Parcel.countDocuments({ status: { $in: ['Booked', 'Picked Up'] } }),
      Parcel.countDocuments({ status: { $in: ['In Transit', 'Out for Delivery'] } }),
      Parcel.countDocuments({ status: 'Delivered' }),
      Parcel.countDocuments({ status: 'Cancelled' }),
      Parcel.find().sort({ createdAt: -1 }).limit(6),
    ]);

    return res.status(200).json({
      stats: {
        totalParcels,
        pendingParcels,
        inTransitParcels,
        deliveredParcels,
        cancelledParcels,
      },
      recentParcels,
    });
  } catch (error) {
    console.error('Dashboard stats error:', error);
    return res.status(500).json({ message: 'Failed to load dashboard statistics.' });
  }
});

// GET /api/parcels - Protected route to list all parcels with optional filters
router.get('/', protect, async (req, res) => {
  try {
    const { status, search } = req.query;
    const filter = {};

    if (status && status !== 'All' && PARCEL_STATUSES.includes(status)) {
      filter.status = status;
    }

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [
        { trackingId: regex },
        { senderName: regex },
        { receiverName: regex },
        { senderPhone: regex },
        { receiverPhone: regex },
      ];
    }

    const parcels = await Parcel.find(filter).sort({ createdAt: -1 });
    return res.status(200).json({ parcels });
  } catch (error) {
    console.error('Get parcels error:', error);
    return res.status(500).json({ message: 'Failed to fetch parcels.' });
  }
});

// POST /api/parcels - Protected route to book a new parcel
router.post('/', protect, async (req, res) => {
  try {
    const {
      senderName,
      senderPhone,
      receiverName,
      receiverPhone,
      pickupAddress,
      deliveryAddress,
      pickupDate,
      createPickupSchedule,
    } = req.body;

    if (
      !senderName?.trim() ||
      !senderPhone?.trim() ||
      !receiverName?.trim() ||
      !receiverPhone?.trim() ||
      !pickupAddress?.trim() ||
      !deliveryAddress?.trim() ||
      !pickupDate
    ) {
      return res.status(400).json({
        message: 'All parcel booking fields are required.',
      });
    }

    if (!isValidPhone(senderPhone) || !isValidPhone(receiverPhone)) {
      return res.status(400).json({
        message: 'Please provide valid sender and receiver phone numbers.',
      });
    }

    const parsedDate = new Date(pickupDate);
    if (Number.isNaN(parsedDate.getTime())) {
      return res.status(400).json({
        message: 'Please provide a valid pickup date.',
      });
    }

    const trackingId = await generateUniqueTrackingId();

    const parcel = await Parcel.create({
      trackingId,
      senderName: senderName.trim(),
      senderPhone: senderPhone.trim(),
      receiverName: receiverName.trim(),
      receiverPhone: receiverPhone.trim(),
      pickupAddress: pickupAddress.trim(),
      deliveryAddress: deliveryAddress.trim(),
      pickupDate: parsedDate,
      status: 'Booked',
      trackingHistory: [
        {
          status: 'Booked',
          location: 'Booking Desk',
          description: DEFAULT_STATUS_DESCRIPTIONS.Booked,
          updatedAt: new Date(),
        },
      ],
      createdBy: req.user._id,
    });

    if (createPickupSchedule) {
      await PickupSchedule.create({
        parcel: parcel._id,
        trackingId: parcel.trackingId,
        customerName: parcel.senderName,
        customerPhone: parcel.senderPhone,
        pickupAddress: parcel.pickupAddress,
        pickupDate: parsedDate,
        timeSlot: '09:00 AM - 12:00 PM',
        notes: 'Automatically scheduled during parcel booking.',
        status: 'Scheduled',
        scheduledBy: req.user._id,
      });
    }

    return res.status(201).json({
      message: 'Parcel booked successfully.',
      parcel,
    });
  } catch (error) {
    console.error('Book parcel error:', error);
    return res.status(500).json({ message: 'Failed to create parcel booking.' });
  }
});

// PATCH /api/parcels/:id/status - Protected route to update parcel delivery status
router.patch('/:id/status', protect, async (req, res) => {
  try {
    const { status, location, description } = req.body;

    if (!status || !PARCEL_STATUSES.includes(status)) {
      return res.status(400).json({
        message: `Invalid status. Allowed values: ${PARCEL_STATUSES.join(', ')}.`,
      });
    }

    const parcel = await Parcel.findById(req.params.id);
    if (!parcel) {
      return res.status(404).json({ message: 'Parcel not found.' });
    }

    parcel.status = status;
    parcel.trackingHistory.push({
      status,
      location: location?.trim() || 'Courier Hub',
      description: description?.trim() || DEFAULT_STATUS_DESCRIPTIONS[status],
      updatedAt: new Date(),
    });

    await parcel.save();

    return res.status(200).json({
      message: `Parcel ${parcel.trackingId} status updated to "${status}".`,
      parcel,
    });
  } catch (error) {
    console.error('Update parcel status error:', error);
    return res.status(500).json({ message: 'Failed to update parcel status.' });
  }
});

module.exports = router;
