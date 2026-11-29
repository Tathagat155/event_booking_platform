// models/Event.js

const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true,
        },

        description: {
            type: String,
            required: true,
        },

        date: {
            type: Date,
            required: true,
        },

        // time: {
        //     type: String,
        //     required: true,
        // },

        location: {
            type: String,
            required: true,
        },

        category: {
            type: String,
            default: 'General',
        },

        imageUrl: {
            type: String,
            default: '',
        },

        ticketPrice: {
            type: Number,
            required:true,
        },

        totalSeats: {
            type: Number,
            required:true,
        },

        availableSeats: {
            type: Number,
            required:true,
            // default: function () {
            //     return this.totalSeats;
            // },
        },

        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
        },
    },
    {
        timestamps: true,
    }
);

// Before saving event
eventSchema.pre('save',async function () {

    // Set available seats equal to total seats
    if (this.isNew) {
        this.availableSeats = this.totalSeats;
    }

});

module.exports = mongoose.model('Event', eventSchema);