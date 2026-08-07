const mongoose = require("mongoose");

const ResumeSchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true,
    trim: true,
  },
  email: {
    type: String,
    trim: true,
    lowercase: true,
  },
  fullName: String,
  phone: String,
  location: String,
  summary: String,
  education: String,
  skills: String,
  experience: String,
  projects: String,
  pdfDataUrl: {
    type: String,
    required: true,
  },
  paymentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Payment",
  },
  isActive: {
    type: Boolean,
    default: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("Resume", ResumeSchema);
