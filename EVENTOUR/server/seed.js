// seed.js

const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');

const User = require('./models/User');
const Event = require('./models/Event');
const Booking = require('./models/Booking');

dotenv.config();

// ================= CONNECT DB =================
mongoose.connect(process.env.MONGODB_URI);

// ================= USERS =================
const users = [
    {
        name: 'Admin User',
        email: 'admin@eventour.com',
        password: 'password123',
        role: 'admin',
    },
    {
        name: 'Demo User',
        email: 'user@eventour.com',
        password: 'password123',
        role: 'user',
    },
    {
        name: 'Alice Johnson',
        email: 'alice@eventour.com',
        password: 'password123',
        role: 'user',
    },
    {
        name: 'Bob Smith',
        email: 'bob@eventour.com',
        password: 'password123',
        role: 'user',
    },
    {
        name: 'Charlie Brown',
        email: 'charlie@eventour.com',
        password: 'password123',
        role: 'user',
    },
    {
        name: 'David Miller',
        email: 'david@eventour.com',
        password: 'password123',
        role: 'user',
    },
];

// ================= EVENTS =================
const events = [
    {
        title: 'React Developer Conference',
        description:
            'Learn advanced React and Node.js concepts from industry experts.',
        date: new Date(
            Date.now() +
                7 * 24 * 60 * 60 * 1000
        ),
        time: '10:00 AM',
        location: 'Delhi',
        category: 'Technology',
        imageUrl:
            'https://images.unsplash.com/photo-1540575467063-178a50c2df87',
        ticketPrice: 999,
        totalSeats: 200,
    },

    {
        title: 'EDM Music Festival',
        description:
            'Enjoy the best EDM night with top DJs.',
        date: new Date(
            Date.now() +
                15 * 24 * 60 * 60 * 1000
        ),
        time: '8:00 PM',
        location: 'Mumbai',
        category: 'Music',
        imageUrl:
            'https://images.unsplash.com/photo-1514525253161-7a46d19cd819',
        ticketPrice: 1500,
        totalSeats: 500,
    },

    {
        title: 'Startup Meetup 2025',
        description:
            'Networking event for startup founders and investors.',
        date: new Date(
            Date.now() +
                20 * 24 * 60 * 60 * 1000
        ),
        time: '11:30 AM',
        location: 'Bangalore',
        category: 'Business',
        imageUrl:
            'https://images.unsplash.com/photo-1556761175-5973dc0f32e7',
        ticketPrice: 2000,
        totalSeats: 150,
    },

    {
        title: 'Art & Design Expo',
        description:
            'Modern art exhibition featuring talented artists.',
        date: new Date(
            Date.now() +
                10 * 24 * 60 * 60 * 1000
        ),
        time: '4:00 PM',
        location: 'Jaipur',
        category: 'Art',
        imageUrl:
            'https://images.unsplash.com/photo-1536924940846-227afb31e2a5',
        ticketPrice: 500,
        totalSeats: 100,
    },

    {
        title: 'AI & Machine Learning Summit',
        description:
            'Explore the future of AI technologies.',
        date: new Date(
            Date.now() +
                25 * 24 * 60 * 60 * 1000
        ),
        time: '9:00 AM',
        location: 'Hyderabad',
        category: 'Technology',
        imageUrl:
            'https://images.unsplash.com/photo-1451187580459-43490279c0fa',
        ticketPrice: 3000,
        totalSeats: 250,
    },
];

// ================= SEED DATABASE =================
const seedDatabase = async () => {
    try {
        console.log(
            '✅ MongoDB connection open...'
        );

        // Delete old data
        await User.deleteMany();
        await Event.deleteMany();
        await Booking.deleteMany();

        console.log(
            '🗑️ Cleared existing data.'
        );

        // ================= CREATE USERS =================

        const salt =
            await bcrypt.genSalt(10);

        const hashedUsers = users.map(
            (user) => ({
                ...user,
                password:
                    bcrypt.hashSync(
                        user.password,
                        salt
                    ),
                isVerified: true,
            })
        );

        const createdUsers =
            await User.insertMany(
                hashedUsers
            );

        console.log(
            `👤 Created ${createdUsers.length} users.`
        );

        // Find admin
        const adminUser =
            createdUsers.find(
                (user) =>
                    user.role === 'admin'
            );

        const normalUsers =
            createdUsers.filter(
                (user) =>
                    user.role === 'user'
            );

        // ================= CREATE EVENTS =================

        const eventsWithAdmin =
            events.map((event) => ({
                ...event,
                availableSeats:
                    event.totalSeats,
                createdBy:
                    adminUser._id,
            }));

        const createdEvents =
            await Event.insertMany(
                eventsWithAdmin
            );

        console.log(
            `🎉 Created ${createdEvents.length} events.`
        );

        // ================= CREATE BOOKINGS =================

        const bookings = [];

        for (const event of createdEvents) {
            // random users
            const selectedUsers =
                normalUsers.sort(
                    () => 0.5 - Math.random()
                );

            const usersToBook =
                selectedUsers.slice(0, 3);

            for (const user of usersToBook) {
                const tickets =
                    Math.floor(
                        Math.random() * 3
                    ) + 1;

                const bookingStatuses = [
                    'pending',
                    'confirmed',
                    'cancelled',
                ];

                const randomStatus =
                    bookingStatuses[
                        Math.floor(
                            Math.random() *
                                bookingStatuses.length
                        )
                    ];

                const paymentStatus =
                    randomStatus ===
                    'confirmed'
                        ? 'paid'
                        : 'pending';

                const booking = {
                    user: user._id,
                    event: event._id,
                    tickets,
                    totalAmount:
                        event.ticketPrice *
                        tickets,
                    bookingStatus:
                        randomStatus,
                    paymentStatus,
                };

                bookings.push(booking);

                // Reduce seats if confirmed
                if (
                    randomStatus ===
                    'confirmed'
                ) {
                    event.availableSeats -=
                        tickets;

                    await event.save();
                }
            }
        }

        await Booking.insertMany(
            bookings
        );

        console.log(
            `🎫 Created ${bookings.length} bookings.`
        );

        console.log('\n🚀 Database Seeded!');
        console.log(
            '----------------------------------'
        );

        console.log(
            'Admin Email: admin@eventour.com'
        );
        console.log(
            'User Email: user@eventour.com'
        );
        console.log(
            'Password: password123'
        );

        console.log(
            '----------------------------------'
        );

        process.exit();

    } catch (error) {

        console.log(
            '❌ Error seeding data:',
            error
        );

        process.exit(1);

    }
};

seedDatabase();