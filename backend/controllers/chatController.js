const User = require("../models/User.js");
const Contact = require("../models/Contact.js");
const Connection = require("../models/Connection.js");
const Conversation = require("../models/Converstation.js");
const Message = require("../models/Message.js");

// This will bring the User & contacts information.
exports.getMe = async (req, res) => {
  const myId = req.userId;

  try {
    // 1. Find the user
    const user = await User.findOne({ _id: myId }).select("fullname photo");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User with this number Not found",
      });
    }

    // 2. Find the user's Contact document
    const contactList = await Contact.findOne({
      userId: user._id,
    });

    if (!contactList) {
      return res.status(200).json({
        success: true,
        user,
        contacts: [],
      });
    }

    // 3. Find connections in BOTH directions
    const connections = await Connection.find({
      $or: [{ userId: contactList._id }, { contactId: contactList._id }],
      status: { $in: ["accepted", "pending"] },
    })
      .populate({
        path: "userId",
        populate: {
          path: "userId",
          select: "fullname photo username about",
        },
      })
      .populate({
        path: "contactId",
        populate: {
          path: "userId",
          select: "fullname photo username about",
        },
      });

    // 4. Extract the OTHER person's information
    const contacts = connections
      .map((connection) => {
        let otherContact;
        let requestType;

        // If current user is in userId,
        // the other person is in contactId.
        if (connection.userId?._id.toString() === contactList._id.toString()) {
          otherContact = connection.contactId;
          requestType = "sent";
        }

        // Otherwise, current user is in contactId,
        // so the other person is in userId.
        else {
          otherContact = connection.userId;
          requestType = "received";
        }

        // Protect against missing populated documents
        if (!otherContact || !otherContact.userId) {
          return null;
        }

        return {
          contact_id: otherContact.userId._id,
          contact_fullname: otherContact.userId.fullname,
          contact_photo: otherContact.userId.photo,
          contact_about: otherContact.userId.about,
          contact_status: connection.status,
          request_type: requestType,
        };
      })
      .filter(Boolean);

    const contactsWithTime = await Promise.all(
      contacts.map(async (contact) => {
        if (contact.contact_status !== "accepted") {
          return { ...contact, lastMessageAt: null };
        }

        const conversation = await Conversation.findOne({
          $or: [
            { participant1: user._id, participant2: contact.contact_id },
            { participant1: contact.contact_id, participant2: user._id },
          ],
        });

        const latestMessage = conversation
          ? await Message.findOne({ conversationId: conversation._id })
              .sort({ createdAt: -1 })
              .select("createdAt text image senderId")
          : null;

        return {
          ...contact,
          lastMessageAt: latestMessage?.createdAt || null,
          lastMessage: latestMessage
            ? {
                text: latestMessage.text,
                image: latestMessage.image,
                senderId: latestMessage.senderId,
              }
            : null,
        };
      }),
    );

    // 5. Return user and contacts
    return res.status(200).json({
      success: true,
      user,
      contacts: contactsWithTime,
    });
  } catch (err) {
    console.log(err);

    return res.status(500).json({
      success: false,
      message: err.message || "Internal server error",
    });
  }
};

// New route to send request to the contact.
exports.searchSelectContact = async (req, res) => {
  // This time the sender is me - (as I am sending requests to other).
  const myId = req.userId;
  const { receiverId } = req.body;

  try {
    if (!myId || !receiverId) {
      return res.status(404).json({
        status: false,
        message: "Send me both Ids",
      });
    }

    const senderContact = await Contact.findOne({
      userId: myId,
    }).populate({
      path: "userId",
      select: "fullname photo about",
    });

    const receiverContact = await Contact.findOne({
      userId: receiverId,
    }).populate({
      path: "userId",
      select: "photo fullname about",
    });

    if (!senderContact || !receiverContact) {
      return res.status(404).json({
        status: false,
        message: "Contact document not found",
      });
    }

    // if user, there make its status pending
    // Create a pending connection
    await Connection.create({
      userId: senderContact._id,
      contactId: receiverContact._id,
      status: "pending",
    });

    const requestData = {
      contact_id: senderContact.userId._id,
      contact_fullname: senderContact.userId.fullname,
      contact_photo: senderContact.userId.photo,
      contact_about: senderContact.userId.about,
      contact_status: "pending",
      request_type: "received",
    };

    // 3. Get Socket.IO instance
    const io = req.app.get("io");

    // 4. Notify receiver in real time
    io.to(`user:${receiverId}`).emit("new_connection_request", requestData);

    return res.status(201).json({
      status: true,
      message: "request successfully send.",
      newConnection: {
        contact_id: receiverContact.userId._id,
        contact_fullname: receiverContact.userId.fullname,
        contact_photo: receiverContact.userId.photo,
        contact_about: receiverContact.userId.about,
        contact_status: "pending",
      },
    });
  } catch (err) {
    console.log(err);
    return res.status(500).json({
      status: false,
      message: err.message || "Internal server Error",
    });
  }
};

// New route to return response by accepting or rejecting the request.
exports.actionOnRequest = async (req, res) => {
  // Logged-in user is the receiver.
  const myId = req.userId;

  // ID of the person who sent the request.
  const { senderId, action } = req.body;

  try {
    const Actions = ["accepted", "rejected"];

    if (!Actions.includes(action)) {
      return res.status(400).json({
        status: false,
        message: "Wrong request",
      });
    }

    // Finding sender contact id on basis of userId
    const senderContact = await Contact.findOne({
      userId: senderId,
    });

    const receiverContact = await Contact.findOne({
      userId: myId,
    });

    if (!senderContact || !receiverContact) {
      return res.status(404).json({
        status: false,
        message: "Contact document not found",
      });
    }

    // Finally finding Request.
    const findConnection = await Connection.findOne({
      userId: senderContact._id,
      contactId: receiverContact._id,
      status: "pending",
    });

    if (!findConnection) {
      return res
        .status(404)
        .json({ status: false, message: "Connection not found" });
    }

    if (action == "accepted") {
      findConnection.status = "accepted";
      await findConnection.save();
    } else if (action == "rejected") {
      await findConnection.deleteOne();
    }

    // Notify the original sender.
    const io = req.app.get("io");

    io.to(`user:${senderId}`).emit("connection_request_updated", {
      contact_id: myId,
      action,
    });

    if (action === "accepted") {
      const onlineUsers = req.app.get("onlineUsers");
      const senderIsOnline = onlineUsers.has(String(senderId));
      const receiverIsOnline = onlineUsers.has(String(myId));

      if (receiverIsOnline) {
        io.to(`user:${senderId}`).emit("presence:update", {
          userId: String(myId),
          isOnline: true,
        });
      }

      if (senderIsOnline) {
        io.to(`user:${myId}`).emit("presence:update", {
          userId: String(senderId),
          isOnline: true,
        });
      }
    }

    return res.status(200).json({
      status: true,
      message: `Successfull marked the request as ${action}`,
    });
  } catch (err) {
    console.log(err.message);
    return res.status(500).json({
      status: false,
      message: err.message || "Something went wrong",
    });
  }
};

// HELP by ChatGPT- regex: search for text patterns, options: search case-insensitive
exports.searchUsers = async (req, res) => {
  const { username } = req.query;
  const myId = req.userId;

  try {
    const myContact = await Contact.findOne({ userId: myId });

    // Find all connections
    // {userId, status, contactId}
    const connections = await Connection.find({
      $or: [{ userId: myContact._id }, { contactId: myContact._id }],
    });

    // Now find only those Ids which are our contacts, in connections
    // all contacts- {ids...}
    const connectedContactsIds = connections.map((contact) => {
      return contact.userId.toString() == myContact._id.toString()
        ? contact.contactId
        : contact.userId;
    });

    // Lets find now, all userIds - {ids,...}
    const connectedUsers = await Contact.find({
      _id: { $in: connectedContactsIds },
    }).select("userId");

    // Turn the {{_id, userId}, {_id, userId}, ...} -> [userId, ...]
    const excludedIdList = connectedUsers.map((contact) => {
      return contact.userId;
    });

    const users = await User.find({
      _id: { $nin: [myId, ...excludedIdList] },
      username: {
        $regex: `^${username}`,
        $options: "i",
      },
    }).select("fullname username photo");

    return res.status(200).json({
      status: true,
      users,
    });
  } catch (err) {
    return res.status(500).json({
      status: false,
      message: err.message,
    });
  }
};
