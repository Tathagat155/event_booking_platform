// controllers/eventController.js

const Event = require('../models/Event');

// ================= GET ALL EVENTS =================
const getAllEvents = async (req, res) => {

    try {

        const filters={};
        if(req.query.category){
            filters.category=req.query.category;
        }
        if(req.query.ticketPrice){
            filters.ticketPrice=req.query.ticketPrice;
        }
        const events = await Event.find(filters).sort({
            createdAt: -1,
        });

        res.status(200).json({
            success: true,
            count: events.length,
            events,
        });

    } catch (error) {

        console.log('Get Events Error:', error);

        res.status(500).json({
            success: false,
            message: 'Server Error',
        });

    }

};

// ================= GET SINGLE EVENT =================
const getEventById = async (req, res) => {

    try {

        const event = await Event.findById(req.params.id);

        if (!event) {
            return res.status(404).json({
                success: false,
                message: 'Event not found',
            });
        }

        res.status(200).json({
            success: true,
            event,
        });

    } catch (error) {

        console.log('Get Event Error:', error);

        res.status(500).json({
            success: false,
            message: 'Server Error',
        });

    }

};

// ================= CREATE EVENT =================
const createEvent = async (req, res) => {

    try {

        const {
            title,
            description,
            date,
            // time,
            location,
            ticketPrice,
            totalSeats,
            imageUrl,
            category,
            availableSeats,
        } = req.body;

        // Validation
        if (
            !title ||
            !description ||
            !date ||
            // !time ||
            !location
        ) {
            return res.status(400).json({
                success: false,
                message: 'Please fill all required fields',
            });
        }

        const event = await Event.create({
            title,
            description,
            date,
            // time,
            location,
            ticketPrice,
            totalSeats,
            imageUrl,
            category,
            // availableSeats,
            availableSeats: Number(totalSeats),
            createdBy: req.user._id,
        });

        res.status(201).json({
            success: true,
            message: 'Event created successfully',
            event,
        });

    } catch (error) {

        console.log('Create Event Error:', error);

        res.status(500).json({
            success: false,
            message: 'Server Error',
        });

    }

};

// ================= UPDATE EVENT =================
const updateEvent = async (req, res) => {

    try {

        const event = await Event.findById(req.params.id);

        if (!event) {
            return res.status(404).json({
                success: false,
                message: 'Event not found',
            });
        }

        const updatedEvent = await Event.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                new: true,
                runValidators: true,
            }
        );

        res.status(200).json({
            success: true,
            message: 'Event updated successfully',
            event: updatedEvent,
        });

    } catch (error) {

        console.log('Update Event Error:', error);

        res.status(500).json({
            success: false,
            message: 'Server Error',
        });

    }

};

// ================= DELETE EVENT =================
const deleteEvent = async (req, res) => {

    try {

        const event = await Event.findById(req.params.id);

        if (!event) {
            return res.status(404).json({
                success: false,
                message: 'Event not found',
            });
        }

        await event.deleteOne();

        res.status(200).json({
            success: true,
            message: 'Event deleted successfully',
        });

    } catch (error) {

        console.log('Delete Event Error:', error);

        res.status(500).json({
            success: false,
            message: 'Server Error',
        });

    }

};

module.exports = {
    getAllEvents,
    getEventById,
    createEvent,
    updateEvent,
    deleteEvent,
};