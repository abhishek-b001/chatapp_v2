const User = require("../models/User.js");
const Contact = require("../models/Contact.js");
const Connection = require("../models/Connection.js");

// This will bring the User & contacts information.
exports.getMe = async (req, res) => {
  const { phonenumber } = req.query;

  try {
    const user = await User.findOne({ phonenumber }).select("fullname photo");
    console.log(user);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User with this number Not found",
      });
    }

    const contactList = await Contact.findOne({ userId: user._id });

    if (!contactList) {
      return res.status(200).json({
        success: true,
        user,
        contacts: [],
      });
    }

    // If we have contactlist present, that means to return those all contacts.
    const connections = await Connection.find({
      userId: contactList._id,
      status: "accepted",
    }).populate({
      // Gone into ContactId, not to take Id but its inner content.
      path: "contactId",
      populate: {
        // Gone into UserId, not to take its id, but for its info bcz Information is not directly present in the Contact Model.
        path: "userId",
        select: "fullname photo username about",
      },
    });

    // Now returning contact list information to the user.
    const contacts = connections.map((connection) => {
      const contact_id = connection.contactId.userId._id;
      const contact_fullname = connection.contactId.userId.fullname;
      const contact_photo = connection.contactId.userId.photo;
      const contact_about = connection.contactId.userId.about;

      return {
        contact_id,
        contact_fullname,
        contact_photo,
        contact_about,
      };
    });

    return res.status(202).json({
      success: true,
      user: user,
      contacts,
    });
  } catch (err) {
    console.log(err);

    return res.status(500).json({
      success: false,
      message: err || "Internal server error",
    });
  }
};

// New route to send request to the contact.
exports.searchSelectContact = async (req, res) => {
  // This time the sender is me - (as I am sending requests to other).
  const { sender_username, receiver_username } = req.body;
  try {
    // Note who is sending the request.
    const sender = await User.findOne({
      username: sender_username,
    });

    if (!sender) {
      return res.status(404).json({
        status: false,
        message: "Authenticated user not found",
      });
    }

    // Find is the searching person exist.
    const receiver = await User.findOne({ username: receiver_username });

    if (!receiver) {
      return res.status(404).json({
        status: true,
        message: "User does not exist",
      });
    }

    const senderContact = await Contact.findOne({
      userId: sender._id,
    });

    const receiverContact = await Contact.findOne({
      userId: receiver._id,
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

    return res.status(202).json({
      status: true,
      message: "request successfully send.",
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
  // This time the reciever is me - (as I am performing action on requests).
  const { sender_username, receiver_username, action } = req.body;

  try {
    const Actions = ["accepted", "rejected"];

    if (!Actions.includes(action)) {
      return res.status(400).json({
        status: false,
        message: "Wrong request",
      });
    }

    const sender = await User.findOne({
      username: sender_username,
    });

    const receiver = await User.findOne({
      username: receiver_username,
    });

    if (!sender || !receiver) {
      return res.status(404).json({
        status: false,
        message: "User not found",
      });
    }

    const senderContact = await Contact.findOne({
      userId: sender._id,
    });

    const receiverContact = await Contact.findOne({
      userId: receiver._id,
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
    });

    if (!findConnection) {
      return res
        .status(404)
        .json({ status: false, message: "Connection not found" });
    }

    if (findConnection.status !== "pending") {
      return res.status(202).json({
        status: true,
        message: "Already actioned on request",
      });
    }

    if (action == "accepted") {
      findConnection.status = "accepted";
      await findConnection.save();
    } else if (action == "rejected") {
      findConnection.status = "rejected";
      await findConnection.save();
    }

    return res.status(202).json({
      status: true,
      message: `Successfull marked the request as ${action}`,
    });
  } catch (err) {
    console.log(err.message);
    return res.json({
      status: false,
      message: err.message || "Something went wrong",
    });
  }
};

exports.searchUsers = async (req, res) => {
  const { username } = req.query;

  // HELP by ChatGPT- regex: search for text patterns, options: search case-insensitive
  try {
    const users = await User.find({
      username: {
        $regex: `^${username}`,
        $options: "i",
      },
    }).select("fullname username photo");
    // console.log(typeof users);
    return res.status(200).json({
      success: true,
      users,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};
