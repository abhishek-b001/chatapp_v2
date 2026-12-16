// Here all the message posting retreiving and all related parts will be handle
const Conversation = require("../models/Converstation.js");
const Message = require("../models/Message.js");

const { uploadTooCloudinary } = require("../utils/uploadCloudinary.js");

exports.getMessages = async (req, res) => {
  const myId = req.userId;
  const selectedContactId = req.params.selectedContact;

  if (!myId || !selectedContactId) {
    return res.status(400).json({
      status: false,
      message: `MyId is ${myId}, \n SelectedId is ${selectedContactId}`,
    });
  }
  try {
    const conversation = await Conversation.findOne({
      $or: [
        { participant1: myId, participant2: selectedContactId },
        { participant1: selectedContactId, participant2: myId },
      ],
    });
    if (!conversation) {
      return res.status(200).json({
        status: true,
        messageList: [],
      });
    }

    const conv_id = conversation._id;
    // If conversation there, get All messages with respect to the participants
    const messageList = await Message.find({
      conversationId: conv_id,
    }).sort({ createdAt: 1 });

    return res.status(200).json({
      status: true,
      messageList,
    });
  } catch (err) {
    console.log(err.message);
    return res.status(500).json({
      status: false,
      message: err.message || "Something went wrong in getMessages",
    });
  }
};

// Message can only post who is logged-In.
exports.sendMessage = async (req, res) => {
  const myId = req.userId;
  const selectedContactId = req.params.selectedContact;

  // FormData sends message as a string
  const message = req.body.message || "";

  if (!myId || !selectedContactId) {
    return res.status(400).json({
      status: false,
      message: "Invalid sender or receiver ID",
    });
  }

  try {
    let imageUrl = null;

    // Upload image if provided
    if (req.file) {
      const uploaded = await uploadTooCloudinary(req.file);
      imageUrl = uploaded.secure_url;
    }

    // Require either text or image
    if (!message.trim() && !imageUrl) {
      return res.status(400).json({
        status: false,
        message: "Text or image is required",
      });
    }

    // Find or create conversation
    let conversation = await Conversation.findOne({
      $or: [
        {
          participant1: myId,
          participant2: selectedContactId,
        },
        {
          participant1: selectedContactId,
          participant2: myId,
        },
      ],
    });

    if (!conversation) {
      conversation = await Conversation.create({
        participant1: myId,
        participant2: selectedContactId,
      });
    }

    // Save message
    const newMessage = await Message.create({
      conversationId: conversation._id,
      senderId: myId,
      text: message.trim(),
      image: imageUrl,
    });

    // Notify both participants so their other active sessions stay in sync.
    const io = req.app.get("io");
    const realtimeMessage = {
      ...newMessage.toObject(),
      recipientId: selectedContactId.toString(),
    };

    io.to(`user:${selectedContactId}`)
      .to(`user:${myId}`)
      .emit("new_message", realtimeMessage);

    return res.status(201).json({
      status: true,
      message: "Message successfully saved",
      data: newMessage,
    });
  } catch (err) {
    console.error("Send message error:", err);

    return res.status(500).json({
      status: false,
      message: "Unable to send message",
    });
  }
};
