const User = require("../models/User.js");

exports.createAcc = async (req, res, next) => {

    try{
        const {fullname, username, about, phonenumber} = req.body;
        const user = new User({
            fullname,
            username,
            about,
            phonenumber
        });

        await user.save();
        console.log("saving user to DB");

        res.status(201).json({
            message: "Successfully saved User",
            user: fullname
        });
        
    } catch(err){
        res.status(402).json(err.message);
    }
    
    return;
}