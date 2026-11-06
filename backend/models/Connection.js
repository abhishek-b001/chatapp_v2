const mongoose = require("mongoose");
const {Schema} = mongoose;

const reqSchema = new Schema({
    userId : {
        type: Schema.Types.ObjectId,
        ref: "Contact",
        required: true
    }, 
    status : {
        type: String,
        enum : ["pending", "accepted", "rejected"],
        default: "pending",
    },
    contactId: {
        type: Schema.Types.ObjectId,
        ref: "Contact",
        required: true
    }
}, {
    timestamps: true,
});

reqSchema.index(
    { contactId: 1, userId: 1 },
    { unique: true }
);

const Connection = mongoose.model("Connection", reqSchema);
module.exports = Connection;
