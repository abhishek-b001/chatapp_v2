const User = require("../models/User.js");

exports.createAcc = async (req, res) => {
    // console.log(req.file.buffer.toString('base64'));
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

        res.status(202).json({
            message: "Successfully form is saved",
            student: user
        });
    } catch (err){
        res.status(500).json({
            message: err.message
        })
    }
    
}