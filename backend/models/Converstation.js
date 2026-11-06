const mongoose = require("mongoose");

const converSchema = new mongoose.Schema({
    participant1 : {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    participant2: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
}, {
    timestamps: true,
});

const Conversation = mongoose.model("Conversation", converSchema);
module.exports = Conversation;
