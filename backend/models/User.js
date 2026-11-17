const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
    photo: {
        type: String,
        default: "none"
    },
    fullname: {
        type: String,
        required: true
    },
    username: {
        type: String,
        required: true,
        unique: true
    },
    about: String,
    phonenumber: {
        type: String,
        required: true,
        maxLength: 13,
        unique: true
    },
}, {
    timestamps: true
});

const User = mongoose.model('User', userSchema);

module.exports = User;