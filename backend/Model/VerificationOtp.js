const mongoose = require("mongoose");

const VerificationOtpSchema = new mongoose.Schema({
  userId: {
    type: String,
    trim: true,
  },
  email: {
    type: String,
    trim: true,
    lowercase: true,
  },
  purpose: {
    type: String,
    required: true,
    enum: ["resume", "language", "login"],
  },
  target: String,
  otpHash: {
    type: String,
    required: true,
  },
  otpSalt: {
    type: String,
    required: true,
  },
  expiresAt: {
    type: Date,
    required: true,
  },
  used: {
    type: Boolean,
    default: false,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("VerificationOtp", VerificationOtpSchema);
