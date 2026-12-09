const otpGenerator = require("otp-generator");
const bcrypt = require("bcrypt");

// Local
const User = require("../models/User.js");
const OtpSchema = require("../models/Otp.js");
const generateToken = require("../utils/tokenGenerator.js");

exports.loginAcc = async (req, res, next) => {
  try {
    const { phonenumber } = req.body;

    const exist = await User.findOne({ phonenumber });
    if (!exist) {
      throw Error("User not exist");
    }
    next();
  } catch (err) {
    return res.status(404).json({
      success: false,
      message: err.message,
    });
  }
};

exports.loginOtp = async (req, res) => {
  try {
    const { phonenumber } = req.body;

    // Generates 6 digit otp
    const otp = otpGenerator.generate(6, {
      lowerCaseAlphabets: false,
      upperCaseAlphabets: false,
      specialChars: false,
    });
    const otpHash = await bcrypt.hash(otp, 10);

    const otpData = await OtpSchema.findOne({ phonenumber });

    // send initial OTP
    if (!otpData) {
      const otpInfo = await OtpSchema.create({
        phonenumber,
        otpHash: otpHash,
        expiresAt: new Date(Date.now() + 60 * 1000),
        cycleStartedAt: new Date(),
        attempts: 0,
        resendCount: 0,
      });

      console.log("/sendOTP: ", otp, "\n");

      return res.status(200).json({
        success: true,
        message: "OTP sent successfully.",
        expiresAt: otpInfo.expiresAt,
        remainingResends: 3,
      });
    } else {
      console.log("/sendOTP: ", otp, "\n");

      const diff = otpData.expiresAt - Date.now();

      if (diff > 0) {
        return res.status(429).json({
          success: false,
          message: `Please wait until OTP expires. Remaining time: ${diff}ms.`,
          expiresAt: otpData.expiresAt,
          remainingResends: 3 - otpData.resendCount,
        });
      }

      // Check whether 30 minutes have passed since OTP creation
      const thirtyMinutes = 30 * 60 * 1000;

      // Testing purpose
      // const thirtyMinutes = 5*60*1000;

      const cycleDiff = Date.now() - otpData.cycleStartedAt.getTime();

      if (otpData.resendCount >= 3 && cycleDiff < thirtyMinutes) {
        // Resend limit exhausted
        return res.status(429).json({
          success: false,
          message: "OTP resend limit reached. Try again after 30 minutes.",
        });
      }

      // Only when all resend options finish & 30 minutes passed
      if (otpData.resendCount >= 3 && cycleDiff >= thirtyMinutes) {
        otpData.otpHash = otpHash;
        otpData.expiresAt = new Date(Date.now() + 60 * 1000);
        otpData.attempts = 0;
        otpData.resendCount = 0;
        otpData.cycleStartedAt = new Date();

        await otpData.save();

        console.log("/sendOTP (new cycle):", otp);

        return res.status(200).json({
          success: true,
          message: "OTP sent successfully.",
          expiresAt: otpData.expiresAt,
          remainingResends: 3,
        });
      }

      if (otpData.resendCount < 3) {
        otpData.otpHash = otpHash;
        otpData.expiresAt = new Date(Date.now() + 60 * 1000);
        otpData.attempts = 0;
        otpData.resendCount += 1;

        await otpData.save();

        return res.status(200).json({
          success: true,
          message: "OTP sent successfully.",
          expiresAt: otpData.expiresAt,
          remainingResends: 3 - otpData.resendCount,
        });
      }
    }
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: "Internal server error.",
      error: err.message,
    });
  }
};

exports.loginVerifyOtp = async (req, res) => {
  try {
    const { phonenumber, otp } = req.body;
    const otpData = await OtpSchema.findOne({ phonenumber });

    if (!otpData) {
      return res.status(404).json({
        success: false,
        message: "OTP document not found.",
      });
    }

    const max_attempts = 3;

    // Time difference
    const diff = otpData.expiresAt - Date.now();

    if (diff <= 0) {
      return res.status(400).json({
        success: false,
        message: "OTP has expired. Please request a new OTP.",
      });
    }

    if (otpData.attempts >= max_attempts) {
      return res.status(429).json({
        success: false,
        message: "Maximum attempts exceeded. Please resend OTP.",
      });
    }

    // Verify OTP
    const ok = await bcrypt.compare(String(otp), otpData.otpHash);

    if (!ok) {
      otpData.attempts += 1;
      await otpData.save();

      return res.status(400).json({
        success: false,
        message: "Incorrect OTP.",
        remainingAttempts: max_attempts - otpData.attempts,
      });
    }

    // Find the existing user, bcz we needed user id for jwt token.
    const user = await User.findOne({ phonenumber });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    // Generate JWT
    const token = generateToken(user._id);

    // Set JWT in HTTP-only cookie
    res.cookie("token", token, {
      httpOnly: true,
      secure: false, // true in production with HTTPS
      sameSite: "lax",
      maxAge: 2 * 24 * 60 * 60 * 1000,
    });

    await OtpSchema.deleteOne({ phonenumber });

    return res.status(202).json({
      success: true,
      message: "Correct OTP",
    });
  } catch (err) {
    console.log("verify-otp catch");

    return res.status(500).json({
      success: false,
      message: "Internal server error.",
      error: err.message,
    });
  }
};

exports.logout = async (req, res) => {
  try {
    res.clearCookie("token", {
      httpOnly: true,
      sameSite: "lax",
    });

    return res.status(202).json({
      success: true,
      message: "Successfully, logged Out",
    });
  } catch (err) {
    return res.status(401).json({
      success: false,
      message: err.message,
    });
  }
};
