const otpGenerator = require("otp-generator");
const bcrypt = require("bcrypt");

// Local
const PendingForm = require("../models/PendingForm.js");
const User = require("../models/User.js");

exports.createTempAcc = async (req, res) => {

    try{
        const {fullname, username, about, phonenumber} = req.body;
        // code that changes file to base64
        const photoBase64 = req.file? req.file.buffer.toString('base64') : null; 

        // I know we checked that this user is there or not in db, but this time we check for the validating the User for otp sending.

        // Generates 6 digit otp
        const otp = otpGenerator.generate(6, {lowerCaseAlphabets: false, upperCaseAlphabets: false, specialChars: false});
        console.log("/signup: ", otp, "\n");
        const otpHash = await bcrypt.hash(otp, 10);



        const pendingForm = new PendingForm({
            fullname,
            username,
            about, 
            phonenumber,
            photo: photoBase64,
            otp: {
                otpHash,
                expiresAt: new Date(Date.now() + 2*60*1000),
            },
            registrationExpiresAt: new Date(Date.now() + 30*60*1000)

        });

        await pendingForm.save();
        return res.status(200).json({
            message: ["Otp is sent successfully"],
            data: [pendingForm]
        })

    } catch(err) {
        return res.status(500).json({
            error: ["error at server side", err.message]
        })
    }
    
}

exports.verifyOtp = async (req, res, next) => {

    try{
        const {phonenumber} = req.body;

        const pendingUser = await PendingForm.findOne({phonenumber});

        if (!pendingUser){
            return res.status(400).json({
                error: ["No user with this number"]
            })
        }

        const max_attempts = 3;

        if (pendingUser){
            if (pendingUser.registrationExpiresAt <= Date.now()){
                await pendingUser.deleteOne();
                return res.status(400).json({
                    error: ["You haven't been able to made verification within 30min, session ends"] 
                })
            }

            //Time madhe difference chota hoth janar mhanun
            const diff = pendingUser.otp.expiresAt - Date.now();
            if (diff <= 0){
                return res.status(400).json({
                    error: ["Otp is expired plz, try again."]
                })
            }

            if (pendingUser.otp.attempts >= max_attempts){
                return res.status(400).json({
                    error: ["Attempts exceeded try resending OTP"]
                })
            }
        }

        next();
        
    }catch (err){
        console.log("verify-otp catch");
        return res.status(500).json({
            error: [err.message]
        });
    }
   
}

exports.saveAcc = async (req, res) => {
    try {
        const { phonenumber, otp } = req.body;
        const max_attempts = 3;

        const pendingUser = await PendingForm.findOne({ phonenumber });

        if (!pendingUser) {
            return res.status(404).json({
                error: ["No user with this number"]
            });
        }

        // Check maximum attempts
        if (pendingUser.otp.attempts >= max_attempts) {
            return res.status(400).json({
                error: ["Maximum attempts exceeded. Try resending OTP."]
            });
        }

        // Verify OTP
        const ok = await bcrypt.compare(
            String(otp),
            pendingUser.otp.otpHash
        );

        if (!ok) {
            pendingUser.otp.attempts += 1;
            await pendingUser.save();

            return res.status(400).json({
                error: [
                    `OTP is incorrect. Attempt no. : ${max_attempts - pendingUser.otp.attempts}`
                ]
            });
        }

        // Create account
        await User.create({
            fullname: pendingUser.fullname,
            username: pendingUser.username,
            about: pendingUser.about,
            photo: pendingUser.photo,
            phonenumber: pendingUser.phonenumber
        });

        await pendingUser.deleteOne();

        return res.status(201).json({
            message: ["OTP verified successfully"]
        });

    } catch (err) {
        return res.status(500).json({
            error: [err.message]
        });
    }
};

exports.sendOtp = async (req, res) => {
    try{
        const {phonenumber} = req.body;
        const max_attempts = 3;
        const max_otp_expire = 2*60*1000;
        
        const pendingUser = await PendingForm.findOne({phonenumber});

        if (pendingUser) {
            if (pendingUser.registrationExpiresAt <= Date.now()){
                await pendingUser.deleteOne();
                return res.status(400).json({
                    error: ["You haven't been able to made verification within 30min, session ends"] 
                })
            }

            const diff = pendingUser.otp.expiresAt - Date.now();
            if (diff > 0 ){
                return res.status(400).json({
                    error: [`Wait until OTP get expired ${diff}ms`]
                })
            }

    
            // Generates 6 digit otp    
            const otp = otpGenerator.generate(6, {lowerCaseAlphabets: false, upperCaseAlphabets: false, specialChars: false});
            console.log("/sendOTP: ", otp, "\n");
            const otpHash = await bcrypt.hash(otp, 10);

            pendingUser.otp.otpHash = otpHash;
            pendingUser.otp.expiresAt = new Date(Date.now() + 2*60*1000);
            pendingUser.otp.attempts = 0;
            pendingUser.otp.resendCount +=1;

            await pendingUser.save();

            return res.status(201).json({
                message: [`OTP sent successfully, remaining resend attempts remaining:  ${3 - pendingUser.otp.resendCount}`]
            })
        }

        // If not found pendingUser / document
        return res.status(500).json({
            error: ["OTP Document is not created so far, in PendingForm DB"]
        })

    } catch(err){
        return res.status(500).json({
            error: [err.message]
        })
    }
}