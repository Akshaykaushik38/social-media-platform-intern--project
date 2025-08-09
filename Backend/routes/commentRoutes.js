const express = require('express');
const { body, validationResult } = require("express-validator");
const Comment = require('../models/Comment');
const Post = require('../models/Post');
const protect = require('../middleware/authMiddleware');

const router = express.Router();

// ✅ POST /api/comments/:postId – Add a comment (with validation)
router.post(
  "/:postId",
  protect,
  [
    body("content")
      .trim()
      .notEmpty()
      .withMessage("Comment content is required")
      .isLength({ max: 300 })
      .withMessage("Comment is too long"),
  ],
  async (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    try {
      const post = await Post.findById(req.params.postId);
      if (!post) return res.status(404).json({ msg: "Post not found" });

      const comment = new Comment({
        user: req.user._id,
        post: post._id,
        content: req.body.content,
      });

      await comment.save();
      res.status(201).json(comment);
    } catch (err) {
      next(err); // Forward to error handler
    }
  }
);

// ✅ GET /api/comments/:postId – Fetch all comments for a post
router.get("/:postId", async (req, res, next) => {
  try {
    const comments = await Comment.find({ post: req.params.postId })
      .populate("user", "username avatar")
      .sort({ createdAt: -1 });

    res.json(comments);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
