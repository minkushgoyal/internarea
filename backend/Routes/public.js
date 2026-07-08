const express = require("express");
const router = express.Router();
const Post = require("../Model/Post");
const Comment = require("../Model/Comment");
const Friend = require("../Model/Friend");

const getStartOfToday = () => {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
};

const getPostLimit = (friendCount) => {
  if (friendCount === 0) return 0;
  if (friendCount > 10) return Infinity;
  return friendCount;
};

router.post("/friends", async (req, res) => {
  const { userId, friendId } = req.body;

  if (!userId || !friendId) {
    return res.status(400).json({ error: "userId and friendId are required" });
  }

  if (userId === friendId) {
    return res.status(400).json({ error: "You cannot add yourself as a friend" });
  }

  try {
    const friend = await Friend.findOneAndUpdate(
      { userId, friendId },
      { $setOnInsert: { userId, friendId } },
      { new: true, upsert: true }
    );

    const friendCount = await Friend.countDocuments({ userId });
    res.status(201).json({ friend, friendCount });
  } catch (error) {
    res.status(500).json({ error: "Failed to add friend" });
  }
});

router.get("/friends/:userId", async (req, res) => {
  try {
    const friends = await Friend.find({ userId: req.params.userId }).sort({
      createdAt: -1,
    });

    res.status(200).json({
      friends,
      friendCount: friends.length,
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch friends" });
  }
});

router.get("/friends/:userId/count", async (req, res) => {
  try {
    const friendCount = await Friend.countDocuments({ userId: req.params.userId });
    res.status(200).json({ friendCount });
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch friend count" });
  }
});

router.post("/posts", async (req, res) => {
  const { userId, userName, userPhoto, caption, mediaUrl, mediaType } = req.body;

  if (!userId) {
    return res.status(400).json({ error: "userId is required" });
  }

  if (!caption?.trim() && !mediaUrl) {
    return res.status(400).json({ error: "Caption or media is required" });
  }

  if (mediaType && !["image", "video"].includes(mediaType)) {
    return res.status(400).json({ error: "mediaType must be image or video" });
  }

  try {
    const friendCount = await Friend.countDocuments({ userId });
    const postLimit = getPostLimit(friendCount);

    if (postLimit === 0) {
      return res
        .status(403)
        .json({ error: "You need at least 1 friend to post" });
    }

    if (postLimit !== Infinity) {
      const startOfToday = getStartOfToday();
      const postsToday = await Post.countDocuments({
        userId,
        createdAt: { $gte: startOfToday },
      });

      if (postsToday >= postLimit) {
        return res.status(429).json({
          error: `Daily post limit reached. You can post ${postLimit} time${postLimit > 1 ? "s" : ""} per day with ${friendCount} friend${friendCount > 1 ? "s" : ""}.`,
          friendCount,
          dailyLimit: postLimit,
        });
      }
    }

    const post = await Post.create({
      userId,
      userName,
      userPhoto,
      caption,
      mediaUrl,
      mediaType: mediaUrl ? mediaType : "",
    });

    res.status(201).json(post);
  } catch (error) {
    res.status(500).json({ error: "Failed to create post" });
  }
});

router.get("/posts", async (req, res) => {
  try {
    const posts = await Post.find()
      .sort({ createdAt: -1 })
      .populate({ path: "comments", options: { sort: { createdAt: -1 } } });

    res.status(200).json(posts);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch posts" });
  }
});

router.post("/posts/:id/like", async (req, res) => {
  const { userId } = req.body;

  if (!userId) {
    return res.status(400).json({ error: "userId is required" });
  }

  try {
    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ error: "Post not found" });
    }

    const alreadyLiked = post.likes.includes(userId);
    post.likes = alreadyLiked
      ? post.likes.filter((likedUserId) => likedUserId !== userId)
      : [...post.likes, userId];

    await post.save();
    res.status(200).json({ liked: !alreadyLiked, likes: post.likes });
  } catch (error) {
    const status = error.name === "CastError" ? 400 : 500;
    res.status(status).json({
      error: status === 400 ? "Invalid post ID" : "Failed to update like",
    });
  }
});

router.post("/posts/:id/comment", async (req, res) => {
  const { userId, userName, userPhoto, comment } = req.body;

  if (!userId) {
    return res.status(400).json({ error: "userId is required" });
  }

  if (!comment?.trim()) {
    return res.status(400).json({ error: "Comment is required" });
  }

  try {
    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ error: "Post not found" });
    }

    const newComment = await Comment.create({
      userId,
      userName,
      userPhoto,
      postId: post._id,
      comment,
    });

    post.comments.push(newComment._id);
    await post.save();

    res.status(201).json(newComment);
  } catch (error) {
    const status = error.name === "CastError" ? 400 : 500;
    res.status(status).json({
      error: status === 400 ? "Invalid post ID" : "Failed to add comment",
    });
  }
});

router.post("/posts/:id/share", async (req, res) => {
  try {
    const post = await Post.findByIdAndUpdate(
      req.params.id,
      { $inc: { shares: 1 } },
      { new: true }
    );

    if (!post) {
      return res.status(404).json({ error: "Post not found" });
    }

    res.status(200).json({
      shares: post.shares,
      message: "Post shared successfully",
    });
  } catch (error) {
    const status = error.name === "CastError" ? 400 : 500;
    res.status(status).json({
      error: status === 400 ? "Invalid post ID" : "Failed to share post",
    });
  }
});

module.exports = router;
