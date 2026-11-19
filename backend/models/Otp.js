const mongoose = require("mongoose");

const otpSchema = new mongoose.Schema({
    phonenumber: {
        type: String,
        required: true,
        maxLength: 13,
        unique: true
    },
    
    otpHash: {
        type: String,
        required: true
    },

    expiresAt: {
        type: Date,
        required: true
    },

    attempts: {
        type: Number,
        default: 0
    },

    resendCount: {
        type: Number,
        default: 0
    }
}, {
    timestamps: true
});

const otp = mongoose.model("OTP", otpSchema);
module.exports = otp;