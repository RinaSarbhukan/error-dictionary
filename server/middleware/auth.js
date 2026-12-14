const jwt = require('jsonwebtoken')
const User = require('../models/User')

// PROTECT: only logged-in users can pass
const protect = async (req, res, next) => {
  try {
    const token = req.cookies?.token;

    if (!token) {
      return res.status(401).json({
        message: "Please log in first"
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    console.log("Decoded User ID:", decoded.id);

    const user = await User.findById(decoded.id);

    console.log("User from Database:", user);
    console.log("User Role from Database:", user?.role);

    if (!user) {
      return res.status(401).json({
        message: "User no longer exists"
      });
    }

    req.user = user;
    next();

  } catch (error) {
    if (
      error.name === "JsonWebTokenError" ||
      error.name === "TokenExpiredError"
    ) {
      return res.status(401).json({
        message: "Invalid or expired token"
      });
    }

    res.status(500).json({
      message: error.message
    });
  }
};

    

// ADMIN ONLY: the user must have the admin role
const adminOnly = (req, res, next) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({ message: "Admins only" });
  }
  next();
};

module.exports = { protect, adminOnly };