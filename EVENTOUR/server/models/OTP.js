const mongoose =require('mongoose');

const otpSchema=new mongoose.Schema({
    email:{
        type:String,
        required:true,
    },
    otp:{
        type:String,
        required:true,
    },
    type: {
        type: String,
        enum: [
            'account_verification',
            'booking_verification',
        ],
        required: true,
    },
    createdAt:{
        type:Date,
        default:Date.now,
        expires:300 //otp expires after 5 minutes
    }
})
module.exports=mongoose.model('OTP',otpSchema);