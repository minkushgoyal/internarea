const mongoose = require("mongoose");

const LanguagePreferenceSchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true,
    trim: true,
    unique: true,
  },
  email: {
    type: String,
    trim: true,
    lowercase: true,
  },
  language: {
    type: String,
    required: true,
    enum: ["en", "hi", "es", "pt", "fr", "zh"],
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("LanguagePreference", LanguagePreferenceSchema);
