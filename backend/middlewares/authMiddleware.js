const jwt = require("jsonwebtoken");

const authToken = (req, res, next) => {
  try {
    const token = req.cookies?.token;

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Get yourself logged in first.",
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    req.userId = decoded.userId;

    console.log("Successfully decoded JWT token");

    next();
  } catch (err) {
    return res.status(401).json({
      success: false,
      message: "Session expired. Please login again.",
    });
  }
};

module.exports = authToken;
