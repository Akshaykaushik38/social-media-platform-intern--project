const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { body, validationResult } = require("express-validator");
const User = require("../models/User");
const protect = require("../middleware/authMiddleware");

const router = express.Router();

// @route   POST /api/users/register
router.post("/register", [
  body("username").notEmpty(),
  body("email").isEmail(),
  body("password").isLength({ min: 6 }),
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const { username, email, password } = req.body;
  try {
    let user = await User.findOne({ email });
    if (user) return res.status(400).json({ msg: "User already exists" });

    const hashedPassword = await bcrypt.hash(password, 10);
    user = new User({ username, email, password: hashedPassword });
    await user.save();

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "7d" });
    res.json({ token });
  } catch (err) {
    res.status(500).send("Server error");
  }
});

// @route   POST /api/users/login
router.post("/login", [
  body("email").isEmail().withMessage("Please enter a valid email"),
  body("password").notEmpty().withMessage("Password is required")
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const { email, password } = req.body;
  try {
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ msg: "Invalid credentials" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ msg: "Invalid credentials" });

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "7d" });
    res.json({ token });
  } catch (err) {
    res.status(500).send("Server error");
  }
});


// @route   GET /api/users/logout (dummy route)
router.get("/logout", (req, res) => {
  res.json({ msg: "User logged out" }); // You can clear token on frontend
});

// @route   GET /api/users/profile (protected)
router.get("/profile", protect, async (req, res) => {
  res.json(req.user);
});

// ✅ FOLLOW a user
router.post("/:id/follow", protect, async (req, res) => {
  try {
    const targetUser = await User.findById(req.params.id);
    const currentUser = await User.findById(req.user._id);

    if (!targetUser || !currentUser) return res.status(404).json({ msg: "User not found" });

    if (targetUser.followers.includes(currentUser._id)) {
      return res.status(400).json({ msg: "Already following" });
    }

    targetUser.followers.push(currentUser._id);
    currentUser.following.push(targetUser._id);

    await targetUser.save();
    await currentUser.save();

    res.json({ msg: "Followed successfully" });
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
});

// ✅ UNFOLLOW a user
router.post("/:id/unfollow", protect, async (req, res) => {
  try {
    const targetUser = await User.findById(req.params.id);
    const currentUser = await User.findById(req.user._id);

    if (!targetUser || !currentUser) return res.status(404).json({ msg: "User not found" });

    targetUser.followers = targetUser.followers.filter(id => id.toString() !== currentUser._id.toString());
    currentUser.following = currentUser.following.filter(id => id.toString() !== targetUser._id.toString());

    await targetUser.save();
    await currentUser.save();

    res.json({ msg: "Unfollowed successfully" });
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
});
// ✅ GET all users (for Suggestions page)
router.get("/all", protect, async (req, res) => {
  try {
    const users = await User.find().select("username _id avatar");
    res.json(users);
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
});

module.exports = router;
