const otpGenerator = require("otp-generator");
const bcrypt = require("bcrypt");

// Local
const PendingForm = require("../models/PendingForm.js");
const User = require("../models/User.js");
const Contact = require("../models/Contact.js");
const OtpSchema = require("../models/Otp.js");
const generateToken = require("../utils/tokenGenerator.js");
const { cloudinary } = require("../config/cloudinary.js");

exports.createTempAcc = async (req, res) => {
  try {
    const { fullname, username, about, phonenumber } = req.body;

    //Check whether an OTP document already exists
    const existingOtp = await OtpSchema.findOne({ phonenumber });

    if (existingOtp) {
      const existingPending = await PendingForm.findOne({ phonenumber });

      if (existingPending) {
        return res.status(200).json({
          success: true,
          message: "OTP session already exists.",
          data: existingPending,
          expiresAt: existingOtp.expiresAt,
          remainingResends: 3 - existingOtp.resendCount,
        });
      }
    }

    // code that changes file to base64
    const photoBase64 = req.file ? req.file.buffer.toString("base64") : null;
    const photoUri = `data:${req.file.mimetype};base64,${photoBase64}`;

    const uploadedResult = await cloudinary.uploader.upload(photoUri, {
      folder: "client_profile",
    });

    const { secure_url } = uploadedResult;

    // return;

    // Generates 6 digit otp
    const otp = otpGenerator.generate(6, {
      lowerCaseAlphabets: false,
      upperCaseAlphabets: false,
      specialChars: false,
    });

    console.log("/signup: ", otp, "\n");

    const otpHash = await bcrypt.hash(otp, 10);

    const pendingForm = new PendingForm({
      fullname,
      username,
      about,
      phonenumber,
      photo: secure_url,
      registrationExpiresAt: new Date(Date.now() + 30 * 60 * 1000),
    });

    await pendingForm.save();

    const otpExpiresAt = new Date(Date.now() + 60 * 1000);

    const otpData = await OtpSchema.create({
      phonenumber,
      otpHash,
      expiresAt: otpExpiresAt,
      cycleStartedAt: new Date(),
    });

    return res.status(201).json({
      success: true,
      message: "OTP sent successfully.",
      data: pendingForm,
      expiresAt: otpData.expiresAt,
      remainingResends: 3 - otpData.resendCount,
    });
  } catch (err) {
    console.log(err);
    return res.status(500).json({
      success: false,
      message: "Internal server error.",
      error: err.message,
    });
  }
};

exports.verifyOtp = async (req, res, next) => {
  try {
    const { phonenumber } = req.body;

    const pendingUser = await PendingForm.findOne({ phonenumber });
    const otpData = await OtpSchema.findOne({ phonenumber });

    if (!pendingUser) {
      return res.status(404).json({
        success: false,
        message: "No user found with this phone number.",
      });
    }

    if (!otpData) {
      return res.status(404).json({
        success: false,
        message: "OTP document not found.",
      });
    }

    const max_attempts = 3;

    if (pendingUser) {
      if (pendingUser.registrationExpiresAt <= Date.now()) {
        await pendingUser.deleteOne();

        return res.status(410).json({
          success: false,
          message: "Registration session expired. Please register again.",
        });
      }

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
    }

    next();
  } catch (err) {
    console.log("verify-otp catch");
    console.log(err.message);
    return res.status(500).json({
      success: false,
      message: "Internal server error.",
      error: err.message,
    });
  }
};

exports.saveAcc = async (req, res) => {
  try {
    const { phonenumber, otp } = req.body;
    const max_attempts = 3;

    const pendingUser = await PendingForm.findOne({ phonenumber });
    const otpData = await OtpSchema.findOne({ phonenumber });

    if (!pendingUser) {
      return res.status(404).json({
        success: false,
        message: "No user found with this phone number.",
      });
    }

    if (!otpData) {
      return res.status(404).json({
        success: false,
        message: "OTP document not found.",
      });
    }

    // Check maximum attempts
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

    // Create account
    const user = await User.create({
      fullname: pendingUser.fullname,
      username: pendingUser.username,
      about: pendingUser.about,
      photo: pendingUser.photo,
      phonenumber: pendingUser.phonenumber,
    });

    // Create a Contact document for this user.
    await Contact.create({
      userId: user._id,
    });

    // Generate JWT
    const token = generateToken(user._id);

    // Set JWT in HTTP-only cookie
    // Below cookie will create value as res.cookie(key, value, options)
    res.cookie("token", token, {
      httpOnly: true,
      sameSite: "lax",
      maxAge: 2 * 24 * 60 * 60 * 1000,
    });

    await pendingUser.deleteOne();
    await otpData.deleteOne();

    return res.status(201).json({
      success: true,
      message: "OTP verified successfully. Account created.",
    });
  } catch (err) {
    console.log(err.message);
    return res.status(500).json({
      success: false,
      message: "Internal server error.",
      error: err.message,
    });
  }
};

exports.sendOtp = async (req, res) => {
  try {
    const { phonenumber } = req.body;

    const pendingUser = await PendingForm.findOne({ phonenumber });

    if (!pendingUser) {
      return res.status(404).json({
        success: false,
        message: "No user found with this phone number.",
      });
    }

    const otpData = await OtpSchema.findOne({ phonenumber });

    if (!otpData) {
      return res.status(404).json({
        success: false,
        message: "OTP document not found.",
      });
    }

    // Check registration session expiry
    if (
      !pendingUser.registrationExpiresAt ||
      pendingUser.registrationExpiresAt.getTime() <= Date.now()
    ) {
      await pendingUser.deleteOne();

      return res.status(410).json({
        success: false,
        message: "Registration session expired. Please register again.",
      });
    }

    const diff = new Date(otpData.expiresAt).getTime() - Date.now();

    // OTP is still active: return its actual expiry time
    if (diff > 0) {
      return res.status(429).json({
        success: false,
        message: `Please wait until OTP expires. Remaining time: ${diff}ms.`,
        expiresAt: otpData.expiresAt,
        remainingResends: 3 - otpData.resendCount,
      });
    }

    // Generate new OTP
    const otp = otpGenerator.generate(6, {
      lowerCaseAlphabets: false,
      upperCaseAlphabets: false,
      specialChars: false,
    });

    console.log("/sendOTP: ", otp, "\n");

    const otpHash = await bcrypt.hash(otp, 10);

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
  } catch (err) {
    console.log(err.message);
    return res.status(500).json({
      success: false,
      message: "Internal server error.",
      error: err.message,
    });
  }
};
