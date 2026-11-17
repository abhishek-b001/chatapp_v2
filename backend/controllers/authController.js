const {body, validationResult} = require("express-validator")

// Local
const User = require("../models/User.js");


exports.createAcc = async (req, res) => {
    try{
        const {fullname, username, about, phonenumber} = req.body;
        const photoBase64 = req.file ? req.file.buffer.toString('base64') : null;

        const user = new User({
            fullname,
            username,
            about,
            phonenumber,
            photo: photoBase64
        });

        await user.save();

        res.status(201).json({
            message: "Successfully user created",
            userDetails: user
        });
    } catch (err){
        res.status(500).json({
            error: [err.message]
        })
    }
    
}