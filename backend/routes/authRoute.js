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

const upload = multer({storage});

// Local
const {createAcc} = require("../controllers/authController.js");


authRouter.post("/signup", upload.single('photo'), createAcc);

module.exports = authRouter;