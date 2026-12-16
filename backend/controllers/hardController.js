const User = require("../models/User.js");
const Contact = require("../models/Contact.js");
const Connection = require("../models/Connection.js");
const Conversation = require("../models/Converstation.js");
const Message = require("../models/Message.js");

const { uploadTooCloudinary } = require("../utils/uploadCloudinary.js");
const { cloudinary } = require("../config/cloudinary.js");

exports.deleteMe = async (req, res) => {
  const myId = req.userId;

  try {
    // 1. Find user and contact
    const user = await User.findById(myId);

    if (!user) {
      return res.status(404).json({
        status: false,
        message: "User not found",
      });
    }

    const contact = await Contact.findOne({ userId: myId });

    // 2. Find all conversations involving this user
    const conversations = await Conversation.find({
      $or: [{ participant1: myId }, { participant2: myId }],
    }).select("_id");

    const conversationIds = conversations.map(
      (conversation) => conversation._id,
    );

    // 3. Delete messages from those conversations
    await Message.deleteMany({
      conversationId: { $in: conversationIds },
    });

    // 4. Delete conversations
    await Conversation.deleteMany({
      _id: { $in: conversationIds },
    });

    // 5. Delete connections
    if (contact) {
      await Connection.deleteMany({
        $or: [{ userId: contact._id }, { contactId: contact._id }],
      });

      // 6. Delete contact
      await Contact.deleteOne({ _id: contact._id });
    }

    // Delete profile photo from Cloudinary
    if (user.photoPublicId) {
      await cloudinary.uploader.destroy(user.photoPublicId);
    }
    // 7. Delete user
    await User.deleteOne({ _id: myId });

    // Notify connected clients before disconnecting the deleted user's sessions.
    const io = req.app.get("io");

    if (io) {
      io.emit("user:account_deleted", { userId: String(myId) });
      io.in(`user:${myId}`).disconnectSockets(true);
    }

    return res.status(200).json({
      status: true,
      message: "Account deleted successfully",
    });
  } catch (err) {
    console.error("Delete account error:", err);

    return res.status(500).json({
      status: false,
      message: "Failed to delete account",
    });
  }
};

exports.updatePhoto = async (req, res) => {
  const myId = req.userId;

  try {
    if (!req.file) {
      return res.status(400).json({
        status: false,
        message: "Please select an image",
      });
    }

    const user = await User.findById(myId);

    if (!user) {
      return res.status(404).json({
        status: false,
        message: "User not found",
      });
    }

    const uploaded = await uploadTooCloudinary(req.file);

    const oldPublicId = user.photoPublicId;

    user.photo = uploaded.secure_url;
    user.photoPublicId = uploaded.public_id;

    await user.save();

    // Delete old image only after the new image is saved
    if (oldPublicId) {
      await cloudinary.uploader.destroy(oldPublicId);
    }

    const io = req.app.get("io");

    if (io) {
      io.emit("user:profile_updated", {
        userId: String(user._id),
        fullname: user.fullname,
        about: user.about,
        photo: user.photo,
      });
    }

    return res.status(200).json({
      status: true,
      message: "Profile photo updated",
      data: user,
    });
  } catch (err) {
    console.error(err);

    return res.status(500).json({
      status: false,
      message: "Failed to update profile photo",
    });
  }
};
