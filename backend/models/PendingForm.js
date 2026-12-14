const mongoose = require("mongoose");

const pendingFormSchema = new mongoose.Schema(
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
    },

    about: String,

    email: {
      type: String,
      required: true,
    },

    registrationExpiresAt: {
      type: Date,
      required: true,
    },
  },
  { timestamps: true },
);

const pendingForm = mongoose.model("PendingForm", pendingFormSchema);
module.exports = pendingForm;
