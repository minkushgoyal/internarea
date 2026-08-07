const mongoose = require("mongoose");

const UserAccountSchema = new mongoose.Schema({
  email: {
    type: String,
    trim: true,
    lowercase: true,
  },
  phone: {
    type: String,
    trim: true,
  },
  passwordHash: String,
  passwordSalt: String,
  activeSubscription: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Subscription",
  },
  activeResume: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Resume",
  },
  language: {
    type: String,
    default: "en",
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("UserAccount", UserAccountSchema);
