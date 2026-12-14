const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    photo: {
      type: String,
      default: "none",
    },
    photoPublicId: {
      type: String,
      default: null,
    },
    fullname: {
      type: String,
      required: true,
    },
    username: {
      type: String,
      required: true,
      unique: true,
    },
    about: String,
    email: {
      type: String,
      required: true,
      unique: true,
    },
  },
  {
    timestamps: true,
  },
);

const User = mongoose.model("User", userSchema);

module.exports = User;
