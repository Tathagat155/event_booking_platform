const jwt = require('jsonwebtoken');
const User = require('../models/User');

// ================= PROTECT ROUTES =================
const protect = async (req, res, next) => {

    let token;

    // Check token in headers
    if (
        req.headers.authorization &&
        req.headers.authorization.startsWith('Bearer')
    ) {

        try {

            // Get token
            token = req.headers.authorization.split(' ')[1];

            // Verify token
            const decoded = jwt.verify(
                token,
                process.env.JWT_SECRET
            );

            // Get user from token
            req.user = await User.findById(decoded.id).select('-password');

            // User not found
            if (!req.user) {
                return res.status(401).json({
                    success: false,
                    message: 'User not found',
                });
            }

            next();

        } catch (error) {

            console.log('Auth Middleware Error:', error);

            return res.status(401).json({
                success: false,
                message: 'Not authorized, token failed',
            });

        }

    }

    // No token
    if (!token) {
        return res.status(401).json({
            success: false,
            message: 'Not authorized, no token',
        });
    }
};

// ================= ADMIN MIDDLEWARE =================
const admin = (req, res, next) => {
    if (req.user && req.user.role === 'admin') {
        next();
    } else {
        return res.status(403).json({
            success: false,
            message: 'Admin access only',
        });
    }
};

module.exports = {
    protect,
    admin,
};