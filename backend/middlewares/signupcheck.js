const {body, validationResult} = require("express-validator")
const User = require("../models/User.js");
const OTP = require("../models/Otp.js");

exports.signupCheck= [
    body("photo")
        .custom((value, {req}) => {
            const max_size = 2*1024*1024;
            if (!req.file) return true;

            if (req.file.size > max_size){
                throw new Error("File size must be less than 2MB");
            }

            if (req.file.mimetype !== "image/jpeg"){
                throw new Error("File must be in JPG extension");
            }

            return true;

        }),

    body("fullname")
        .trim()
        .notEmpty()
        .withMessage("Full name is Required")
        .bail()
        .isAlpha("en-US", {ignore: " "})
        .withMessage("Full name must be in format: Akshay Sonar"),

    body("username")
        .trim()
        .notEmpty()
        .withMessage("username is Required")
        .bail()
        .custom(async (value) =>  {
            const existing = await User.findOne({username: value});

            if (existing){
                throw new Error("username is already taken, plz try any other")
            }
        }),

    body("about")
        .trim()
        .optional()
        .bail()
        .isLength({min: 15})
        .withMessage("About Min length must be 20 characters"),
    
    
    body("phonenumber")
        .trim()
        .notEmpty()
        .withMessage("Phone number is required")
        .bail()
        .isLength({ min: 13, max: 13 })
        .withMessage("Phone number must contain 10 digits")
        .bail()
        .isMobilePhone("en-IN", { strictMode: true })
        .withMessage("Phone number only allowed with +91")
        .bail()
        .custom(async (value) =>  {
            const existingUser = await User.findOne({phonenumber: value});
            const existingSlot = await OTP.findOne({phonenumber: value});


            if (existingUser || existingSlot){
                throw new Error("Account with this phonenumber is already Exist.")
            }
        }),


    (req, res, next) => {
        const error = validationResult(req);
        if (!error.isEmpty()){
            //converts error object to array.
            const errorMessages = error.array().map(err => {
                return err.msg;
            })
            return res.status(400).json({error: errorMessages});
        }

        next();
    }
];