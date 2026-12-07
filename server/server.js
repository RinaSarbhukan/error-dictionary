
require("dotenv").config();
const dns = require("dns");
dns.setServers(["8.8.8.8", "1.1.1.1"]);

const express = require("express");
const connectDB = require("./config/db");

const app = express();
const PORT = 5000;

connectDB();
// Home route
app.get("/", (req, res) => {
  res.send("Hello from Error Dictionary API!");
});

// Errors API route
app.get("/api/errors", (req, res) => {
  res.json({
    message: "Errors endpoint is ready",
    data: []
  });
});


// Health check route
app.get("/api/health", (req, res) => {
  res.status(200).json({
    status: "OK",
    message: "Server is healthy"
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
