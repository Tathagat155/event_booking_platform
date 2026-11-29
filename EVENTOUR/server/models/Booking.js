// models/Booking.js

const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },

        event: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Event',
            required: true,
        },

        tickets: {
            type: Number,
            required: true,
            min: 1,
        },

        totalAmount: {
            type: Number,
            required: true,
        },

        bookingStatus: {
            type: String,
            enum: ['pending','confirmed', 'cancelled'],
            default: 'pending',
        },

        paymentStatus: {
            type: String,
            enum: ['pending', 'paid'],
            default: 'pending',
        },
    },
    {
        timestamps: true,
    }
);

bookingSchema.index({ user: 1, event: 1 }, { unique: true });

module.exports = mongoose.model('Booking', bookingSchema);