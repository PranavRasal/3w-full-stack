const express = require('express');
const jwt = require('jsonwebtoken');
const { User } = require('../models/User');
const { Post } = require('../models/Post');
const { requireAuth } = require('../middleware/auth');
const { isValidImageString } = require('../middleware/errorHandler');

const router = express.Router();

function signToken(userId) {
  return jwt.sign({ userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
}

/**
 * POST /api/auth/signup
 * Register a new user account in the `users` collection.
 */
router.post('/signup', async (req, res, next) => {
  try {
    const { username, displayName, email, password, avatar, bio } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const cleanEmail = String(email).trim().toLowerCase();
    // Derive a clean username if user didn't provide one explicitly
    let cleanUsername = username
      ? String(username).trim().toLowerCase().replace(/[^a-z0-9_]/g, '')
      : cleanEmail.split('@')[0].replace(/[^a-z0-9_]/g, '').slice(0, 20);

    if (cleanUsername.length < 3) {
      cleanUsername = `${cleanUsername || 'user'}${Math.floor(100 + Math.random() * 900)}`;
    }

    const existingEmail = await User.findOne({ email: cleanEmail });
    if (existingEmail) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }

    const existingUsername = await User.findOne({ username: cleanUsername });
    if (existingUsername) {
      return res.status(409).json({ message: `Username "@${cleanUsername}" is already taken.` });
    }

    if (avatar && !isValidImageString(avatar)) {
      return res.status(400).json({ message: 'Avatar must be a valid image URL or uploaded image.' });
    }

    const user = await User.create({
      username: cleanUsername,
      displayName: (displayName || cleanUsername).trim(),
      email: cleanEmail,
      password: String(password),
      avatar: avatar ? String(avatar).trim() : '',
      bio: bio ? String(bio).trim() : '',
      points: 25, // Welcome bonus matching TaskPlanet UI
      walletBalance: 0,
    });

    const token = signToken(user._id);
    return res.status(201).json({
      message: 'Account created successfully!',
      token,
      user: user.toPublicJSON(true),
    });
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/auth/login
 * Authenticate with email and password.
 */
router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Please enter both email and password.' });
    }

    const user = await User.findOne({ email: String(email).trim().toLowerCase() }).select('+password');
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const isMatch = await user.comparePassword(String(password));
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const token = signToken(user._id);
    return res.json({
      message: 'Welcome back!',
      token,
      user: user.toPublicJSON(true),
    });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/auth/me
 * Return the currently authenticated user profile.
 */
router.get('/me', requireAuth, async (req, res) => {
  return res.json({ user: req.user.toPublicJSON(true) });
});

/**
 * PATCH /api/auth/profile
 * Update displayName, bio, or avatar — syncs snapshot fields on existing posts.
 */
router.patch('/profile', requireAuth, async (req, res, next) => {
  try {
    const { displayName, bio, avatar } = req.body;
    const user = req.user;

    if (typeof displayName === 'string' && displayName.trim().length > 0) {
      user.displayName = displayName.trim().slice(0, 40);
    }
    if (typeof bio === 'string') {
      user.bio = bio.trim().slice(0, 160);
    }
    if (typeof avatar === 'string') {
      if (avatar.trim() && !isValidImageString(avatar)) {
        return res.status(400).json({ message: 'Avatar must be a valid image URL or uploaded image.' });
      }
      user.avatar = avatar.trim();
    }

    await user.save();

    // Sync updated displayName/avatar/tier onto user's posts
    await Post.updateMany(
      { author: user._id },
      {
        $set: {
          authorDisplayName: user.displayName,
          authorAvatar: user.avatar,
          authorTier: user.tier,
          authorLevel: user.level,
        },
      }
    );

    return res.json({
      message: 'Profile updated!',
      user: user.toPublicJSON(true),
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
