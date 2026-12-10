const express = require("express");
const {
  getMe,
  searchSelectContact,
  actionOnRequest,
  searchUsers,
} = require("../controllers/chatController");
const chatRouter = express.Router();

// Routes
// Retrieve profile and contacts
chatRouter.get("/me", getMe);
// Search user or send request
chatRouter.post("/me/search", searchSelectContact);
// Accept or reject request
chatRouter.post("/me/search/action", actionOnRequest);
// Search users by real-time-prefix
chatRouter.get("/me/search", searchUsers);

module.exports = chatRouter;
