const express = require("express");
const {
  getMe,
  searchSelectContact,
  actionOnRequest,
  searchUsers,
} = require("../controllers/chatController");
const {
  getMessages,
  sendMessage,
} = require("../controllers/messageController");
const authMiddleware = require("../middlewares/authMiddleware");
const { upload } = require("../config/cloudinary.js");
const { deleteMe, updatePhoto } = require("../controllers/hardController.js");

const chatRouter = express.Router();

// Routes
// Saving owner/loggedIn userId to the request.
chatRouter.use(authMiddleware);
// Retrieve profile and contacts
chatRouter.get("/me", getMe);
// Send invitation.
chatRouter.post("/me/search", searchSelectContact);
// Accept or reject request
chatRouter.post("/me/search/action", actionOnRequest);
// Search users by real-time-prefix
chatRouter.get("/me/search", searchUsers);
// Get conversation messages between me & selectedContact
chatRouter.get("/me/:selectedContact", getMessages);
// Post/Send the message to selectedContact from mee
chatRouter.post("/me/:selectedContact", upload.single("photo"), sendMessage);

// Delete account request
chatRouter.delete("/me", deleteMe);

// Update the contact info
chatRouter.patch("/me/photo", upload.single("photo"), updatePhoto);

module.exports = chatRouter;
