const express = require("express");
const authRoutes = require("./src/routes/authRoutes");
const blogRoutes = require("./src/routes/blogRoutes");

const app = express();

app.use(express.json());

app.use("/api/auth", authRoutes);

app.use("/api/blogs", blogRoutes);

// Test endpoint
app.get("/", (req, res) => {
  res.send("Server is working!");
});

module.exports = app;