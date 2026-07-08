const mongoose = require("mongoose");

const PostSchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true,
    trim: true,
  },
  userName: String,
  userPhoto: String,
  caption: {
    type: String,
    default: "",
    trim: true,
  },
  mediaUrl: {
    type: String,
    default: "",
  },
  mediaType: {
    type: String,
    enum: ["image", "video", ""],
    default: "",
  },
  likes: {
    type: [String],
    default: [],
  },
  comments: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Comment",
    },
  ],
  shares: {
    type: Number,
    default: 0,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("Post", PostSchema);
