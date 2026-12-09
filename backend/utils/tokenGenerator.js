const jwt = require("jsonwebtoken");

const generateToken = (userId) => {
  return jwt.sign(
    // Data
    { userId },
    // Secret
    process.env.JWT_SECRET,
    // Expiry time
    { expiresIn: "2d" },
  );
};

module.exports = generateToken;
