// Here all the message posting retreiving and all related parts will be handle
const Conversation = require("../models/Converstation.js");
const Message = require("../models/Message.js");

exports.getMessages = async (req, res) => {
  const myId = req.userId;
  const selectedContactId = req.params.selectedContact;

  if (!myId || !selectedContactId) {
    return res.status(404).json({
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
      return res.status(202).json({
        status: true,
        messageList: [],
      });
    }

    const conv_id = conversation._id;
    // If conversation there, get All messages with respect to the participants
    const messageList = await Message.find({
      conversationId: conv_id,
    }).sort({ createdAt: 1 });

    return res.status(202).json({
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
  const { message } = req.body;

  if (!myId || !selectedContactId || myId === selectedContactId) {
    return res.status(400).json({
      status: false,
      message: `IDs are not Good: \n MyId is ${myId}\n SelectedId is ${selectedContactId}`,
    });
  }

  if (!message.text) {
    return res.status(400).json({
      status: false,
      message: "Atleast text is required",
    });
  }

  try {
    let conversation = await Conversation.findOne({
      $or: [
        { participant1: myId, participant2: selectedContactId },
        { participant1: selectedContactId, participant2: myId },
      ],
    });

    if (!conversation) {
      conversation = await Conversation.create({
        participant1: myId,
        participant2: selectedContactId,
      });
    }

    const conv_id = conversation._id; // Safely accessible here in both cases

    const newMessage = await Message.create({
      conversationId: conv_id,
      senderId: myId,
      text: message.text,
      image: message.image,
    });

    // Get Socket.IO instance
    const io = req.app.get("io");

    // Send message to receiver
    io.to(`user:${selectedContactId}`).emit("new_message", newMessage);

    return res.status(202).json({
      status: true,
      message: "Message successfully saved",
      data: newMessage,
    });
  } catch (err) {
    console.log(err.message);
    return res.status(500).json({
      status: false,
      message: err.message || "Internal Server error",
    });
  }
};

// This is the method to get receiver id.
// const receiverId =
//   conversation.participant1.toString() === senderId.toString()
//     ? conversation.participant2
//     : conversation.participant1;
