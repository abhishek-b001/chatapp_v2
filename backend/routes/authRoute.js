const express = require("express");
const authRouter = express.Router();
const multer = require("multer");
const upload = multer();

// Local
const {createAcc} = require("../controllers/authController.js");


authRouter.post("/signup", upload.none(), createAcc);

module.exports = authRouter;