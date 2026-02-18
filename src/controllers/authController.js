const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

// SIGNUP: create a new user
const signup = async (req, res) => {
  try {
    const { first_name, last_name, email, password } = req.body;

    // 1. Check that all fields are given
    if (!first_name || !last_name || !email || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }

    // 2. Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "Email already in use" });
    }

    // 3. Hash (scramble) password
    const hashedPassword = await bcrypt.hash(password, 10);

    // 4. Save new user
    const user = await User.create({
      first_name,
      last_name,
      email,
      password: hashedPassword,
    });

    // 5. Respond
    res.status(201).json({
      message: "User created successfully",
      user_id: user._id,
    });
  } catch (err) {
    console.error(err);
    res
      .status(500)
      .json({ message: "Server error", error: err.message });
  }
};

// LOGIN: authenticate user and give them a token
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // 1. Find user by email
    const user = await User.findOne({ email });
    if (!user) {
      return res
        .status(400)
        .json({ message: "Invalid email or password" });
    }

    // 2. Compare passwords
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res
        .status(400)
        .json({ message: "Invalid email or password" });
    }

    // 3. Create JWT token
    const token = jwt.sign(
      { userId: user._id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    // 4. Send token back
    res.json({
      message: "Login successful",
      token,
    });
  } catch (err) {
    console.error(err);
    res
      .status(500)
      .json({ message: "Server error", error: err.message });
  }
};

module.exports = { signup, login };