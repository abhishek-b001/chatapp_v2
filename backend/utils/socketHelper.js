const Contact = require("../models/Contact.js");
const Connection = require("../models/Connection.js");

exports.getAcceptedContactIds = async (userId) => {
  const myContact = await Contact.findOne({
    userId,
  });

  if (!myContact) return [];

  const connections = await Connection.find({
    $or: [{ userId: myContact._id }, { contactId: myContact._id }],
    status: "accepted",
  });

  const otherContactIds = connections.map((connection) => {
    return connection.userId.toString() === myContact._id.toString()
      ? connection.contactId
      : connection.userId;
  });

  const otherContacts = await Contact.find({
    _id: { $in: otherContactIds },
  }).select("userId");

  return otherContacts.map((contact) => contact.userId.toString());
};
