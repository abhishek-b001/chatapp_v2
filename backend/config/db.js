const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
  } catch (err) {
    console.log("Status: 500, MongoDB error,\nerror: ", err.message);
    process.exit();
  }
};

module.exports = connectDB;
