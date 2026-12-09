const mongoose = require("mongoose");

const otpSchema = new mongoose.Schema(
  {
    phonenumber: {
      type: String,
      required: true,
      maxLength: 13,
      unique: true,
    },

    otpHash: {
      type: String,
      required: true,
    },

    expiresAt: {
      type: Date,
      required: true,
    },

    cycleStartedAt: {
      type: Date,
      default: Date.now,
    },

    attempts: {
      type: Number,
      default: 0,
    },

    resendCount: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  },
);

// Automatically deletes the OTP document after 1 hour of inactivity (Not validated, no resend, ...)
otpSchema.index({ updatedAt: 1 }, { expireAfterSeconds: 3600 });

const otp = mongoose.model("OTP", otpSchema);
module.exports = otp;
