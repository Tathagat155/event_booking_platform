const dotenv = require('dotenv');
const nodemailer = require('nodemailer');

dotenv.config();

// Create transporter
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS // Fixed typo
    }
});

// ================= BOOKING EMAIL =================
exports.sendBookingEmail = async (userEmail, userName, eventTitle) => {
    try {

        const mailOptions = {
            from: process.env.EMAIL_USER,
            to: userEmail,
            subject: `Event Booking Confirmation: ${eventTitle}`,
            html: `
                <div style="font-family: Arial, sans-serif; padding: 20px;">
                    <h2>Hello ${userName},</h2>

                    <p>Your booking for the event has been confirmed successfully.</p>

                    <div style="background-color: #f4f4f4; padding: 15px; border-radius: 8px;">
                        <h3>Event Details</h3>
                        <p><strong>Event:</strong> ${eventTitle}</p>
                    </div>

                    <p>Thank you for booking with us.</p>

                    <br/>

                    <p>Regards,</p>
                    <h4>Event Booking Team</h4>
                </div>
            `
        };

        await transporter.sendMail(mailOptions);

        console.log(`Booking email sent to ${userEmail}`);

    } catch (error) {

        console.log(`Error sending booking email to ${userEmail}:`, error);

    }
};

// ================= OTP EMAIL =================
exports.sendOtpEmail = async (userEmail, otp, type) => {

    try {
        const title=type==='account_verification'?'Verify your Eventour Account':'Eventour Booking Verification';
        const msg=type==='account_verification'
        ?'Please use the following OTP to verify your new Eventour acccount.':
        'Please use the following OTP to verify and confirm your event booking.';

        const mailOptions = {
            from: process.env.EMAIL_USER,
            to: userEmail,
            subject: title,
            html: `
                <div style="font-family: Arial, sans-serif; padding: 20px;">
                    
                    <h2>Event Booking OTP Verification ${title}</h2>

                    <p>Your OTP for <strong>${msg}</strong> is:</p>

                    <h1 style="color: #007bff; letter-spacing: 5px;">
                        ${otp}
                    </h1>

                    <p>This OTP is valid for a short time.</p>

                    <br/>

                    <p>If you did not request this OTP, please ignore this email.</p>

                    <br/>

                    <h4>Event Booking Team</h4>

                </div>
            `,
        };

        await transporter.sendMail(mailOptions);

        console.log(`OTP email sent to ${userEmail} for ${type}`);

    } catch (error) {

        console.log(
            `Error sending OTP email to ${userEmail} for ${type}:`,
            error
        );

    }
};