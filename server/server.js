
const express = require("express");

const app = express();

const PORT = 5000;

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
