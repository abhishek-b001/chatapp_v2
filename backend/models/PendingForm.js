const mongoose = require("mongoose");

const pendingFormSchema = new mongoose.Schema({
    photo: {
        type: String,
        default: "none"
    },
    fullname: {
        type: String,
        required: true
    },
    username: {
        type: String,
        required: true,
        unique: true
    },
    about: String,
    phonenumber: {
        type: String,
        required: true,
        maxLength: 13,
        unique: true
    },
    otp: {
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
    },

    registrationExpiresAt: {
        type: Date,
        required: true
    }

}, { timestamps: true });

const pendingForm = mongoose.model("PendingForm", pendingFormSchema);
module.exports = pendingForm;