const express = require("express");
const router = express.Router();
const Post = require("../models/Post");
const User = require("../models/User");
const protect = require("../middleware/authMiddleware");
const mongoose = require("mongoose");

const { body, validationResult } = require("express-validator"); // Make sure this is at top of file

router.post("/create", protect, [
  body("caption").notEmpty().withMessage("Caption is required"),
  body("image").notEmpty().withMessage("Image is required")
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const { caption, image } = req.body;
  try {
    const post = new Post({ user: req.user._id, caption, image });
    await post.save();
    res.status(201).json({ msg: "Post created successfully", post });
  } catch (error) {
    res.status(500).json({ msg: "Server error" });
  }
});

// ✅ Get Posts of Followed Users + Own Posts
router.get("/getallposts", protect, async (req, res) => {
  try {
    const currentUser = await User.findById(req.user._id);

    const followingIds = currentUser.following.map(id => id.toString());
    followingIds.push(req.user._id.toString()); // include own posts

    const posts = await Post.find({ user: { $in: followingIds } })
      .populate("user", "username avatar")
      .sort({ createdAt: -1 });

    res.status(200).json(posts);
  } catch (error) {
    console.error("Error fetching followed posts:", error.message);
    res.status(500).json({ msg: "Server error" });
  }
});

// ✅ Get Single Post by ID
router.get("/:id", async (req, res) => {
  try {
    const post = await Post.findById(req.params.id)
      .populate("user", "username avatar");

    if (!post) {
      return res.status(404).json({ msg: "❌ Post not found" });
    }

    res.status(200).json(post);
  } catch (error) {
    console.error("Error getting post:", error.message);
    res.status(500).json({ msg: "Server error" });
  }
});

// ✅ Like or Unlike a Post
router.post("/:id/like", protect, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ msg: "Post not found" });

    const userId = req.user._id.toString();
    const alreadyLiked = post.likes.includes(userId);

    if (alreadyLiked) {
      post.likes = post.likes.filter(id => id.toString() !== userId);
    } else {
      post.likes.push(userId);
    }

    await post.save();

    res.json({
      msg: alreadyLiked ? "Unliked the post" : "Liked the post",
      totalLikes: post.likes.length
    });
  } catch (error) {
    console.error("Error liking post:", error.message);
    res.status(500).json({ msg: "Server error" });
  }
});

// ✅ FIXED: Get all posts by a specific user with proper validation
router.get("/user/:userId", async (req, res) => {
  try {
    const { userId } = req.params;
    
    // Debug logging
    console.log("Requested userId:", userId);
    console.log("Type of userId:", typeof userId);
    
    // Validate userId is provided and not "undefined"
    if (!userId || userId === "undefined" || userId === "null") {
      return res.status(400).json({ msg: "Invalid user ID provided" });
    }

    // Validate ObjectId format
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ msg: "Invalid user ID format" });
    }

    const posts = await Post.find({ user: userId })
      .populate("user", "username avatar")
      .sort({ createdAt: -1 });

    res.json(posts);
  } catch (err) {
    console.error("Error getting user posts:", err.message);
    res.status(500).json({ msg: "Server error" });
  }
});

module.exports = router;