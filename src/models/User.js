const mongoose = require("mongoose");

// This defines how a User should look in the database
const userSchema = new mongoose.Schema(
  {
    first_name: {
      type: String,
      required: true,
    },
    last_name: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
      unique: true, // two users can't use the same email
    },
    password: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true, // adds createdAt and updatedAt automatically
  }
);

// Turn the schema into a model we can use in code
module.exports = mongoose.model("User", userSchema);