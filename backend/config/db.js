const mongoose = require("mongoose");

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("Status: 200, MongoDB is connected successfully.");
    } catch (err){
        console.log("Status: 500, MongoDB error,\nerror: ", err.message);
        process.exit();
    }
};

module.exports = connectDB;