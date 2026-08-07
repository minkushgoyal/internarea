const mongoose = require("mongoose");

const PaymentSchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true,
    trim: true,
  },
  feature: {
    type: String,
    required: true,
    enum: ["subscription", "resume"],
  },
  plan: String,
  amount: {
    type: Number,
    required: true,
  },
  orderId: String,
  paymentId: String,
  signature: String,
  status: {
    type: String,
    default: "paid",
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("Payment", PaymentSchema);
