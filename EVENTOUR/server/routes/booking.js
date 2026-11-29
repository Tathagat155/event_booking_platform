const express = require('express');

const router = express.Router();

const {
    createBooking,
    getMyBookings,
    getAllBookings,
    cancelBooking,
    sendBookingOTP,
    confirmBooking

} = require('../controllers/bookingController');

const {
    protect,
    admin,
} = require('../middleware/auth');

// ================= USER ROUTES =================

// Create booking
router.post(
    '/',
    protect,
    createBooking
);

// Get logged-in user bookings
router.get(
    '/my',
    protect,
    getMyBookings
);

// Cancel booking
router.delete(
    '/:id',
    protect,
    cancelBooking
);
router.post(
    '/send-otp',
    protect,
    sendBookingOTP
);

// ================= ADMIN ROUTES =================

// Get all bookings
router.get(
    '/',
    protect,
    admin,
    getAllBookings
);
router.put(
    '/:id/confirm',
    protect,
    admin,
    confirmBooking
);

module.exports = router;