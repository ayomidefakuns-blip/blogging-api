const express = require("express");
const {
  createBlog,
  getBlogs,
  getBlogById,
  updateBlog,
  getMyBlogs,
} = require("../controllers/blogController");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// Public: get all published blogs
router.get("/", getBlogs);

// Protected: get all blogs created by the logged-in user
router.get("/my-blogs", authMiddleware, getMyBlogs);

// Public: get a single blog by id
router.get("/:id", getBlogById);

// Protected: only logged in user can create
router.post("/", authMiddleware, createBlog);

// Protected: only owner can update
router.put("/:id", authMiddleware, updateBlog);

module.exports = router;