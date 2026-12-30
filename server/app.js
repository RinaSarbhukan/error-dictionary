const express = require("express");
const helmet = require("helmet");
const cors = require("cors");
const morgan = require("morgan");
const cookieParser = require("cookie-parser");
const connectDB = require("./config/db");
const { notFound, errorHandler } = require("./middleware/errorHandler");

const app = express();

app.set("trust proxy", 1);

// Frontend origins allowed to call this API
const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(helmet());
if (process.env.NODE_ENV !== "test") {
  app.use(morgan(process.env.NODE_ENV === "production" ? "combined" : "dev"));
}
app.use((req, res, next) => {
  const host = req.get("host");
  const origins = host
    ? new Set([...allowedOrigins, `${req.protocol}://${host}`])
    : new Set(allowedOrigins);

  cors({
    origin: (origin, callback) => {
      if (!origin || origins.has(origin)) {
        return callback(null, true);
      }
      return callback(null, false);
    },
    credentials: true,
  })(req, res, next);
});
app.use(express.json());
app.use(cookieParser());

app.get("/", (req, res) => {
  res.send("Hello from Error Dictionary API!");
});

app.get("/api/health", (req, res) => {
  res.status(200).json({
    status: "OK",
    message: "Server is healthy",
  });
});

if (process.env.NODE_ENV !== "test") {
  app.use("/api", async (req, res, next) => {
    try {
      await connectDB();
      next();
    } catch (error) {
      next(error);
    }
  });
}

app.use("/api/errors", require("./routes/ErrorRoutes"));
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/bookmarks", require("./routes/bookmarks"));

// These two must stay at the very end
app.use(notFound);
app.use(errorHandler);

module.exports = app;