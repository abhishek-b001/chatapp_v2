const express = require("express");
const authRouter = express.Router();
const multer = require("multer");

// const storage = multer.diskStorage({
//     destination: (req, file, cb) => {
//         cb(null, "uploads/");
//     },
//     filename: (req, file, cb) => {
//         cb(null, Date.now() + "-" + file.originalname);
//     }
// })

const storage = multer.memoryStorage();

const upload = multer({ storage });

// Local
const {
  createTempAcc,
  verifyOtp,
  saveAcc,
  sendOtp,
} = require("../controllers/signupController.js");
const {
  loginAcc,
  loginOtp,
  loginVerifyOtp,
  logout,
} = require("../controllers/loginController.js");
const { signupCheck } = require("../middlewares/signupcheck.js");
const { getMe } = require("../controllers/sessionController.js");
const authMiddleware = require("../middlewares/authMiddleware.js");

authRouter.post("/signup", upload.single("photo"), signupCheck, createTempAcc);
authRouter.post("/verify", verifyOtp, saveAcc);
authRouter.post("/resend-otp", sendOtp);
authRouter.post("/signin", loginAcc, loginOtp);
authRouter.post("/signin-resend-otp", loginOtp);
authRouter.post("/signin-verify-otp", loginVerifyOtp);
authRouter.get("/me", authMiddleware, getMe);
authRouter.post("/logout", logout);

module.exports = authRouter;
