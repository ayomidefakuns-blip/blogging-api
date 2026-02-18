const Blog = require("../models/Blog");

// Helper to estimate reading time (~200 words per minute)
const calculateReadingTime = (text) => {
  const wordsPerMinute = 200;
  const words = text ? text.split(/\s+/).length : 0;
  const minutes = Math.ceil(words / wordsPerMinute) || 1;
  return `${minutes} min read`;
};

// =======================
//  CREATE BLOG (POST)
//  POST /api/blogs
//  Protected (needs JWT)
// =======================
const createBlog = async (req, res) => {
  try {
    const { title, description, body, tags, state } = req.body;

    if (!title || !body) {
      return res
        .status(400)
        .json({ message: "Title and body are required" });
    }

    const reading_time = calculateReadingTime(body);

    const blog = await Blog.create({
      title,
      description,
      body,
      tags,
      state,                // "draft" or "published"
      reading_time,
      author: req.user.id,  // from authMiddleware
    });

    return res.status(201).json({
      message: "Blog created successfully",
      blog,
    });
  } catch (err) {
    console.error(err);
    return res
      .status(500)
      .json({ message: "Server error", error: err.message });
  }
};

// ===========================================
//  GET PUBLISHED BLOGS (LIST)
//  GET /api/blogs
//  Public (no auth)
//  Supports: page, per_page, author, title,
//            tags, order_by, order
// ===========================================
const getBlogs = async (req, res) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const per_page = parseInt(req.query.per_page, 10) || 20;

    const { author, title, tags, order_by, order } = req.query;

    // Only published blogs here
    const query = { state: "published" };

    if (author) {
      // author is a userId (string)
      query.author = author;
    }

    if (title) {
      // case-insensitive search in title
      query.title = new RegExp(title, "i");
    }

    if (tags) {
      // tags can be comma separated: ?tags=nodejs,altschool
      const tagsArray = tags.split(",").map((t) => t.trim());
      query.tags = { $in: tagsArray };
    }

    // Sorting
    let sortField = "createdAt"; // default to timestamp
    if (order_by === "read_count") sortField = "read_count";
    if (order_by === "reading_time") sortField = "reading_time";

    const sortOrder = order === "asc" ? 1 : -1; // default desc
    const sort = {};
    sort[sortField] = sortOrder;

    const skip = (page - 1) * per_page;

    const blogs = await Blog.find(query)
      .sort(sort)
      .skip(skip)
      .limit(per_page)
      .populate("author", "first_name last_name email");

    const count = await Blog.countDocuments(query);

    return res.json({
      page,
      per_page,
      count,
      blogs,
    });
  } catch (err) {
    console.error(err);
    return res
      .status(500)
      .json({ message: "Server error", error: err.message });
  }
};

// =======================================
//  GET SINGLE BLOG BY ID
//  GET /api/blogs/:id
//  Public (no auth)
//  Increments read_count for published blogs
// =======================================
const getBlogById = async (req, res) => {
  try {
    const blogId = req.params.id;

    const blog = await Blog.findById(blogId).populate(
      "author",
      "first_name last_name email"
    );

    if (!blog) {
      return res.status(404).json({ message: "Blog not found" });
    }

    // Only published blogs should be visible publicly
    if (blog.state !== "published") {
      return res
        .status(403)
        .json({ message: "Blog is not published" });
    }

    // Increase read_count by 1
    blog.read_count = (blog.read_count || 0) + 1;
    await blog.save();

    return res.json({ blog });
  } catch (err) {
    console.error(err);
    return res
      .status(500)
      .json({ message: "Server error", error: err.message });
  }
};

// =======================================
//  UPDATE BLOG
//  PUT /api/blogs/:id
//  Protected (needs JWT)
//  Only author can update
// =======================================
const updateBlog = async (req, res) => {
  try {
    const blogId = req.params.id;
    const userId = req.user.id; // from authMiddleware

    const { title, description, body, tags, state } = req.body;

    const blog = await Blog.findById(blogId);

    if (!blog) {
      return res.status(404).json({ message: "Blog not found" });
    }

    // Check that the logged in user is the author
    if (blog.author.toString() !== userId) {
      return res.status(403).json({
        message: "You are not allowed to edit this blog",
      });
    }

    // Update only the fields that were sent
    if (title) blog.title = title;
    if (description) blog.description = description;
    if (body) {
      blog.body = body;
      blog.reading_time = calculateReadingTime(body);
    }
    if (tags) blog.tags = tags;
    if (state) blog.state = state; // "draft" or "published"

    const updatedBlog = await blog.save();

    return res.json({
      message: "Blog updated successfully",
      blog: updatedBlog,
    });
  } catch (err) {
    console.error(err);
    return res
      .status(500)
      .json({ message: "Server error", error: err.message });
  }
};

// ===================================================
//  GET MY BLOGS (blogs created by logged-in user)
//  GET /api/blogs/my-blogs
//  Protected (needs JWT)
//  Supports: page, per_page, state
// ===================================================
const getMyBlogs = async (req, res) => {
  try {
    const userId = req.user.id; // from authMiddleware

    const page = parseInt(req.query.page, 10) || 1;
    const per_page = parseInt(req.query.per_page, 10) || 20;
    const state = req.query.state; // optional: draft/published

    const query = { author: userId };
    if (state) {
      query.state = state;
    }

    const skip = (page - 1) * per_page;

    const blogs = await Blog.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(per_page);

    const count = await Blog.countDocuments(query);

    return res.json({
      page,
      per_page,
      count,
      blogs,
    });
  } catch (err) {
    console.error(err);
    return res
      .status(500)
      .json({ message: "Server error", error: err.message });
  }
};

// Export all controller functions
module.exports = {
  createBlog,
  getBlogs,
  getBlogById,
  updateBlog,
  getMyBlogs,
};