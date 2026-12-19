const { rateLimit } = require("express-rate-limit");

// LOGIN: 5 failed attempts per 15 minutes, per IP address
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  skip: () => process.env.NODE_ENV === "test",
  skipSuccessfulRequests: true,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many login attempts. Try again in 15 minutes." },
});

// SIGNUP: 10 requests per hour, per IP address
const signupLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 10,
  skip: () => process.env.NODE_ENV === "test",
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many signups from this IP. Try again in an hour." },
});

module.exports = { loginLimiter, signupLimiter };