const mongoose = require("mongoose");

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("MongoDB is connected successfully.");
    } catch (err){
        console.log("Connection failed, error: ", err.message);
        process.exit();
    }
};

module.exports = connectDB;