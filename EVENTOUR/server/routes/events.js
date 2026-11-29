const express = require('express');

const router = express.Router();

const {
    getAllEvents,
    getEventById,
    createEvent,
    updateEvent,
    deleteEvent,
} = require('../controllers/eventController');

const {
    protect,
    admin,
} = require('../middleware/auth');

// ================= PUBLIC ROUTES =================

// Get all events
router.get('/', getAllEvents);

// Get single event
router.get('/:id', getEventById);

// ================= ADMIN ROUTES =================

// Create event
router.post(
    '/',
    protect,
    admin,
    createEvent
);

// Update event
router.put(
    '/:id',
    protect,
    admin,
    updateEvent
);

// Delete event
router.delete(
    '/:id',
    protect,
    admin,
    deleteEvent
);

module.exports = router;