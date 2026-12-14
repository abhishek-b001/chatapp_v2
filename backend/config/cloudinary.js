const cloudinary = require("cloudinary").v2;
const dotenv = require("dotenv");
const multer = require("multer");

dotenv.config();

const storage = multer.memoryStorage();
const upload = multer({
  storage,

  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB
  },

  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith("image/")) {
      cb(null, true);
    } else {
      cb(new Error("Only image files are allowed"));
    }
  },
});

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

console.log("Cloudinary configuration:", {
  cloud_name: cloudinary.config().cloud_name,
  api_key: cloudinary.config().api_key ? "Loaded" : "Missing",
  api_secret: cloudinary.config().api_secret ? "Loaded" : "Missing",
});

module.exports = { cloudinary, upload };
