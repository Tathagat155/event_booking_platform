// controllers/bookingController.js

const Booking = require('../models/Booking');
const Event = require('../models/Event.js');
const OTP = require('../models/OTP');
const User = require('../models/User');

const {
    sendBookingEmail,
    sendOtpEmail,
} = require('../utils/email');

// ================= GENERATE OTP =================
const generateOtp = () => {
    return Math.floor(
        100000 + Math.random() * 900000
    ).toString();
};

// ================= SEND BOOKING OTP =================
const sendBookingOTP = async (req, res) => {

    try {

        const {
            eventId,
            tickets,
        } = req.body;

        // Validation
        if (!eventId || !tickets) {
            return res.status(400).json({
                success: false,
                message:
                    'Event ID and tickets are required',
            });
        }

        // Find event
        const event = await Event.findById(eventId);

        if (!event) {
            return res.status(404).json({
                success: false,
                message: 'Event not found',
            });
        }

        // Check seats
        if (event.availableSeats < tickets) {
            return res.status(400).json({
                success: false,
                message:
                    'Not enough seats available',
            });
        }

        // Generate OTP
        const otp = generateOtp();

        // Delete previous OTP
        await OTP.deleteMany({
            email: req.user.email,
            type: 'booking_verification',
        });

        // Save OTP
        await OTP.create({
            email: req.user.email,
            otp,
            type: 'booking_verification',
        });

        // Send OTP Email
        await sendOtpEmail(
            req.user.email,
            otp,
            'booking_verification'
        );

        res.status(200).json({
            success: true,
            message:
                'Booking OTP sent successfully',
        });

    } catch (error) {

        console.log(
            'Send Booking OTP Error:',
            error
        );

        res.status(500).json({
            success: false,
            message: 'Server Error',
        });

    }

};

// ================= CREATE BOOKING =================
const createBooking = async (req, res) => {

    try {

        const {
            eventId,
            tickets,
            otp,
        } = req.body;

        // Validation
        if (
            !eventId ||
            !tickets ||
            !otp
        ) {
            return res.status(400).json({
                success: false,
                message:
                    'Event ID, tickets and OTP are required',
            });
        }

        // Find OTP
        const otpRecord = await OTP.findOne({
            email: req.user.email,
            otp,
            type: 'booking_verification',
        });

        if (!otpRecord) {
            return res.status(400).json({
                success: false,
                message: 'Invalid OTP',
            });
        }

        // Find event
        const event = await Event.findById(eventId);

        if (!event) {
            return res.status(404).json({
                success: false,
                message: 'Event not found',
            });
        }

        // Check available seats
        if (event.availableSeats < tickets) {
            return res.status(400).json({
                success: false,
                message:
                    'Not enough seats available',
            });
        }

        // Calculate amount
        const totalAmount =
            event.ticketPrice * Number(tickets);

            const existingBooking = await Booking.findOne({
                user: req.user._id,
                event: eventId,
                bookingStatus: { $in: ['pending', 'confirmed'] }
            });
            
            if (existingBooking) {
                return res.status(400).json({
                    success: false,
                    message:
                        existingBooking.bookingStatus === "pending"
                            ? "You already registered. Waiting for admin confirmation."
                            : "You already booked this event.",
                });
            }

        // Create booking
        const booking = await Booking.create({
            user: req.user._id,
            event: event._id,
            tickets,
            totalAmount,
            bookingStatus: 'pending',
            paymentStatus: 'pending',
        });

        if (event.availableSeats < tickets) {
            return res.status(400).json({
                success: false,
                message: "Not enough seats"
            });
        }
        
        event.availableSeats = event.availableSeats - Number(tickets);
        await event.save();

        // // Reduce seats
        // event.availableSeats -= Number(tickets);

        // await event.save();

        // Delete OTP after successful booking
        await OTP.deleteOne({
            _id: otpRecord._id,
        });

        // Send confirmation email
        await sendBookingEmail(
            req.user.email,
            req.user.name,
            event.title
        );

        res.status(201).json({
            success: true,
            message:
                'Booking created successfully',
            booking,
        });

    } catch (error) {

        console.log(
            'Create Booking Error:',
            error
        );

        res.status(500).json({
            success: false,
            message: 'Server Error',
        });

    }

};

// ================= GET MY BOOKINGS =================
const getMyBookings = async (req, res) => {

    try {

        const bookings = await Booking.find({
            user: req.user._id,
        })
            .populate('event')
            .sort({
                createdAt: -1,
            });

        res.status(200).json({
            success: true,
            count: bookings.length,
            bookings,
        });

    } catch (error) {

        console.log(
            'Get My Bookings Error:',
            error
        );

        res.status(500).json({
            success: false,
            message: 'Server Error',
        });

    }

};

// ================= GET ALL BOOKINGS =================
const getAllBookings = async (req, res) => {

    try {

        const bookings = await Booking.find()
            .populate(
                'user',
                'name email'
            )
            .populate('event')
            .sort({
                createdAt: -1,
            });

        res.status(200).json({
            success: true,
            count: bookings.length,
            bookings,
        });

    } catch (error) {

        console.log(
            'Get All Bookings Error:',
            error
        );

        res.status(500).json({
            success: false,
            message: 'Server Error',
        });

    }

};

// ================= CONFIRM BOOKING =================
const confirmBooking = async (req, res) => {

    try {

        const booking = await Booking.findById(
            req.params.id
        ).populate('event');

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: 'Booking not found',
            });
        }

        // Check if already confirmed
        if (
            booking.bookingStatus ===
            'confirmed'
        ) {
            return res.status(400).json({
                success: false,
                message:
                    'Booking already confirmed',
            });
        }

        // Check event exists
        if (!booking.event) {
            return res.status(404).json({
                success: false,
                message: 'Event not found',
            });
        }

        // Check available seats
        if (
            booking.event.availableSeats <
            booking.tickets
        ) {
            return res.status(400).json({
                success: false,
                message:
                    'Not enough seats available',
            });
        }

        // Update available seats
        booking.event.availableSeats -=
            booking.tickets;

        await booking.event.save();

        // Update booking status
        booking.bookingStatus =
            'confirmed';

        booking.paymentStatus =
            'paid';

        await booking.save();

        res.status(200).json({
            success: true,
            message:
                'Booking confirmed successfully',
            booking,
        });

    } catch (error) {

        console.log(
            'Confirm Booking Error:',
            error
        );

        res.status(500).json({
            success: false,
            message: 'Server Error',
        });

    }

};

// ================= CANCEL BOOKING =================
const cancelBooking = async (req, res) => {
    try {

        const booking = await Booking.findById(req.params.id).populate('event');

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: 'Booking not found',
            });
        }

        // Authorization
        if (
            booking.user.toString() !== req.user._id.toString() &&
            req.user.role !== 'admin'
        ) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized',
            });
        }

        // ❌ Prevent double cancellation
        if (booking.bookingStatus === 'cancelled') {
            return res.status(400).json({
                success: false,
                message: 'Booking already cancelled',
            });
        }

        // ✅ Restore seats ONLY once
        if (booking.event) {
            booking.event.availableSeats = Math.min(
                booking.event.totalSeats,
                booking.event.availableSeats + booking.tickets
            );

            await booking.event.save();
        }

        // Update booking
        booking.bookingStatus = 'cancelled';

        await booking.save();

        return res.status(200).json({
            success: true,
            message: 'Booking cancelled successfully',
        });

    } catch (error) {
        console.log('Cancel Booking Error:', error);

        res.status(500).json({
            success: false,
            message: 'Server Error',
        });
    }
};

module.exports = {
    createBooking,
    getMyBookings,
    getAllBookings,
    cancelBooking,
    sendBookingOTP,
    confirmBooking,
};