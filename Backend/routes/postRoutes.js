const express = require("express");
const router = express.Router();
const Post = require("../models/Post");
const User = require("../models/User");
const protect = require("../middleware/authMiddleware");
const mongoose = require("mongoose");

const { body, validationResult } = require("express-validator");

// ✅ Create Post
router.post(
  "/create",
  protect,
  [
    body("caption").notEmpty().withMessage("Caption is required"),
    body("image").notEmpty().withMessage("Image is required"),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty())
      return res.status(400).json({ errors: errors.array() });

    const { caption, image } = req.body;
    try {
      console.log("Creating post for user:", req.user?._id);

      const post = new Post({
        user: req.user._id,
        caption,
        image,
      });

      await post.save();
      res.status(201).json({ msg: "✅ Post created successfully", post });
    } catch (error) {
      console.error("Error creating post:", error.message);
      res.status(500).json({ msg: "Server error" });
    }
  }
);

// ✅ Get Posts (Followed + Own)
router.get("/getallposts", protect, async (req, res) => {
  try {
    const currentUser = await User.findById(req.user._id);
    if (!currentUser) {
      return res.status(404).json({ msg: "User not found" });
    }

    // ✅ Collect following + self
    const followingIds = (currentUser.following || []).map((id) =>
      id.toString()
    );
    followingIds.push(req.user._id.toString());

    console.log("Fetching posts for IDs:", followingIds);

    const posts = await Post.find({ user: { $in: followingIds } })
      .populate("user", "username avatar")
      .sort({ createdAt: -1 });

    res.status(200).json(posts);
  } catch (error) {
    console.error("Error fetching followed posts:", error.message);
    res.status(500).json({ msg: "Server error" });
  }
});

/* 
   ⚡️ QUICK TEST OPTION:
   If you want to see ALL posts regardless of following,
   replace the above route with this:

router.get("/getallposts", protect, async (req, res) => {
  try {
    const posts = await Post.find()
      .populate("user", "username avatar")
      .sort({ createdAt: -1 });

    res.status(200).json(posts);
  } catch (error) {
    console.error("Error fetching posts:", error.message);
    res.status(500).json({ msg: "Server error" });
  }
});
*/

// ✅ Get Single Post by ID
router.get("/:id", async (req, res) => {
  try {
    const post = await Post.findById(req.params.id).populate(
      "user",
      "username avatar"
    );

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
      post.likes = post.likes.filter((id) => id.toString() !== userId);
    } else {
      post.likes.push(userId);
    }

    await post.save();

    res.json({
      msg: alreadyLiked ? "Unliked the post" : "Liked the post",
      totalLikes: post.likes.length,
    });
  } catch (error) {
    console.error("Error liking post:", error.message);
    res.status(500).json({ msg: "Server error" });
  }
});

// ✅ Get Posts by User
router.get("/user/:userId", async (req, res) => {
  try {
    const { userId } = req.params;

    if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ msg: "Invalid user ID" });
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
