const express = require("express");
const helmet = require("helmet");
const cors = require("cors");
const morgan = require("morgan");
const cookieParser = require("cookie-parser");
const { notFound, errorHandler } = require("./middleware/errorHandler");

const app = express();

// Frontend origins allowed to call this API (add the live URL on Day 30)
const allowedOrigins = [process.env.CLIENT_URL || "http://localhost:5173"];

app.use(helmet());
if (process.env.NODE_ENV !== "test") {
  app.use(morgan(process.env.NODE_ENV === "production" ? "combined" : "dev"));
}
app.use(cors({ origin: allowedOrigins, credentials: true }));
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

app.use("/api/errors", require("./routes/ErrorRoutes"));
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/bookmarks", require("./routes/bookmarks"));

// These two must stay at the very end
app.use(notFound);
app.use(errorHandler);

module.exports = app;