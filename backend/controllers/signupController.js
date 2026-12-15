const bcrypt = require("bcrypt");

// Local
const PendingForm = require("../models/PendingForm.js");
const User = require("../models/User.js");
const Contact = require("../models/Contact.js");
const OtpSchema = require("../models/Otp.js");
const generateToken = require("../utils/tokenGenerator.js");
const { cloudinary } = require("../config/cloudinary.js");
const { generateOtp } = require("../utils/otpGenerator.js");
const { sendEmail } = require("../utils/mailer.js");

// Small helper just to avoid repeating the email block 3 times
const sendOtpEmail = async (email, fullname, otp) => {
  const subject = "Chat App Account - Verification Code";
  const htmlContent = `<div style="font-family: Arial, sans-serif; color: #333; padding: 20px">
    <h2>Hello ${fullname},</h2>

    <p>Good to see you.</p>

    <p>Now, Enter following OTP into those placeholder to verify yourself:</p>

    <h1 style="color: #2563eb; letter-spacing: 5px">${otp}</h1>

    <p>This OTP is valid for 60 seconds.</p>

    <p>Lets then See you into Chat App</p>
  </div>`;

  await sendEmail({ toEmail: email, subject, htmlContent });
};

exports.createTempAcc = async (req, res) => {
  try {
    const { fullname, username, about, email } = req.body;

    //Check whether an OTP document already exists
    const existingOtp = await OtpSchema.findOne({ email });

    if (existingOtp) {
      const existingPending = await PendingForm.findOne({ email });

      if (existingPending) {
        const oldPublicId = existingPending.photoPublicId;

        // If user selected a new photo
        if (req.file) {
          const photoBase64 = req.file.buffer.toString("base64");
          const photoUri = `data:${req.file.mimetype};base64,${photoBase64}`;

          const uploaded = await cloudinary.uploader.upload(photoUri, {
            folder: "client_profile",
          });

          existingPending.photo = uploaded.secure_url;
          existingPending.photoPublicId = uploaded.public_id;
        }

        // Update other signup information
        existingPending.fullname = fullname;
        existingPending.username = username;
        existingPending.about = about;

        await existingPending.save();

        // Remove old image only after successful database save
        if (req.file && oldPublicId) {
          await cloudinary.uploader.destroy(oldPublicId);
        }

        return res.status(200).json({
          success: true,
          message: "OTP session already exists. Details updated.",
          data: existingPending,
          expiresAt: existingOtp.expiresAt,
          remainingResends: 3 - existingOtp.resendCount,
        });
      }
    }

    console.log("cloudinary part starting...");

    // Cloudinary Part:
    // code that changes file to base64
    let secure_url = null;
    let photoPublicId = null;
    if (req.file) {
      const photoBase64 = req.file.buffer.toString("base64");
      const photoUri = `data:${req.file.mimetype};base64,${photoBase64}`;

      const uploadedResult = await cloudinary.uploader.upload(photoUri, {
        folder: "client_profile",
      });

      secure_url = uploadedResult.secure_url;
      photoPublicId = uploadedResult.public_id;
    }
    console.log("Cloudinary part completed");

    // Generates 6 digit otp
    const otp = generateOtp();
    console.log("/signup: ", otp, "\n");

    const otpHash = await bcrypt.hash(otp, 10);

    const pendingForm = new PendingForm({
      fullname,
      username,
      about,
      email,
      photo: secure_url,
      photoPublicId,
      registrationExpiresAt: new Date(Date.now() + 30 * 60 * 1000),
    });

    await pendingForm.save();

    const otpExpiresAt = new Date(Date.now() + 60 * 1000);

    const otpData = await OtpSchema.create({
      email,
      otpHash,
      expiresAt: otpExpiresAt,
      cycleStartedAt: new Date(),
    });

    // { toEmail, subject, htmlContent }

    await sendOtpEmail(email, fullname, otp);

    return res.status(201).json({
      success: true,
      message: "OTP sent successfully.",
      data: pendingForm,
      expiresAt: otpData.expiresAt,
      remainingResends: 3 - otpData.resendCount,
    });
  } catch (err) {
    console.log("Signup error: ", err);
    return res.status(500).json({
      success: false,
      message: "Internal server error.",
      error: err.message,
    });
  }
};

exports.verifyOtp = async (req, res, next) => {
  try {
    const { email } = req.body;

    const pendingUser = await PendingForm.findOne({ email });
    const otpData = await OtpSchema.findOne({ email });

    if (!pendingUser) {
      return res.status(404).json({
        success: false,
        message: "No user found with this email.",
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
    const { email, otp } = req.body;
    const max_attempts = 3;

    const pendingUser = await PendingForm.findOne({ email });
    const otpData = await OtpSchema.findOne({ email });

    if (!pendingUser) {
      return res.status(404).json({
        success: false,
        message: "No user found with this email.",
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
      photoPublicId: pendingUser.photoPublicId,
      email: pendingUser.email,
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
    const { email } = req.body;

    const pendingUser = await PendingForm.findOne({ email });

    if (!pendingUser) {
      return res.status(404).json({
        success: false,
        message: "No user found with this email.",
      });
    }

    const otpData = await OtpSchema.findOne({ email });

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
    const otp = generateOtp();

    console.log("/sendOTP: ", otp, "\n");

    const otpHash = await bcrypt.hash(otp, 10);

    otpData.otpHash = otpHash;
    otpData.expiresAt = new Date(Date.now() + 60 * 1000);
    otpData.attempts = 0;
    otpData.resendCount += 1;

    await otpData.save();

    // { toEmail, subject, htmlContent }
    const fullname = pendingUser.fullname;
    await sendOtpEmail(email, fullname, otp);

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
