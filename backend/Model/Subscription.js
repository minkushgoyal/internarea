const mongoose = require("mongoose");

const SubscriptionSchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true,
    trim: true,
  },
  plan: {
    type: String,
    required: true,
    enum: ["free", "bronze", "silver", "gold"],
  },
  price: {
    type: Number,
    required: true,
  },
  internshipLimit: {
    type: Number,
    required: true,
  },
  expiresAt: {
    type: Date,
    required: true,
  },
  paymentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Payment",
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("Subscription", SubscriptionSchema);
