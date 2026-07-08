const mongoose = require("mongoose");

const FriendSchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true,
    trim: true,
  },
  friendId: {
    type: String,
    required: true,
    trim: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

FriendSchema.index({ userId: 1, friendId: 1 }, { unique: true });

module.exports = mongoose.model("Friend", FriendSchema);
