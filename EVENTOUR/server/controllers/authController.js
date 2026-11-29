const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const OTP = require('../models/OTP');

const { sendOtpEmail } = require('../utils/email');

// ================= GENERATE OTP =================
const generateOtp = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

const generateToken=(id,role)=>{
    return jwt.sign({id,role},process.env.JWT_SECRET,{expiresIn:'7d'});
}

// ================= REGISTER USER =================
const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Validate fields
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'All fields are required',
      });
    }

    // Check existing user
    const userExists = await User.findOne({ email });

    if (userExists) {
      return res.status(400).json({
        success: false,
        message: 'User already exists',
      });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Generate OTP
    const otp = generateOtp();
    // Save OTP in OTP collection
await OTP.create({
  email,
  otp,
  type: 'account_verification',
});

    // Create user
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      otp,
      role:'user',
      isVerified: false,
    });

  

    // Send OTP Email
    await sendOtpEmail(
      email,
      otp,
      'account_verification'
    );

    res.status(201).json({
      success: true,
      message:
        'User registered successfully. OTP sent to email.',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });

  } catch (error) {

    console.error('Register Error:', error);

    res.status(500).json({
      success: false,
      message: 'Server Error',
    });

  }
};

// ================= VERIFY OTP =================
const verifyOtp = async (req, res) => {

  try {

    const { email, otp } = req.body;

    // Validate fields
    if (!email || !otp) {
      return res.status(400).json({
        success: false,
        message: 'Email and OTP are required',
      });
    }

    // Find user
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    console.log("Entered OTP:", otp);
console.log("Saved OTP:", user.otp);

    // Check OTP
    // Find OTP from database
const validOtp = await OTP.findOne({
  email,
  otp,
  type: 'account_verification',
});

if (!validOtp) {
  return res.status(400).json({
    success: false,
    message: 'Invalid OTP',
  });
}

    // Verify user
    user.isVerified = true;

    await user.save();

    await OTP.deleteOne({
      _id: validOtp._id,
    });

    

    res.status(200).json({
      success: true,
      message: 'OTP verified successfully',
      _id:user._id,
      name:user.name,
      email:user.email,
      role:user.role,
      token:generateToken(user._id,user.role)
    });

  } catch (error) {

    console.error('OTP Verification Error:', error);

    res.status(500).json({
      success: false,
      message: 'Server Error',
    });

  }
};

// ================= LOGIN USER =================
const loginUser = async (req, res) => {

  try {

    const { email, password } = req.body;

    // Validate fields
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required',
      });
    }

    // Find user
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'Invalid credentials',
      });
    }

    // Compare password
    const isMatch = await bcrypt.compare(
      password,
      user.password
    );

    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: 'Invalid credentials',
      });
    }

    // Check if verified
    if (!user.isVerified && user.role==="user") {

      // Generate new OTP
      const newOtp = generateOtp();

      user.otp = newOtp;

      await user.save();

      // Send verification OTP again
      await sendOtpEmail(
        email,
        newOtp,
        'account_verification'
      );

      return res.status(401).json({
        success: false,
        message:
          'Account not verified. New OTP sent to your email.',
      });
    }

    

    

    res.status(200).json({
      success: true,
      message: 'Login successful',
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      token:generateToken(user._id,user.role),
    });

  } catch (error) {

    console.error('Login Error:', error);

    res.status(500).json({
      success: false,
      message: 'Server Error',
    });

  }
};

module.exports = {
  registerUser,
  loginUser,
  verifyOtp,
};