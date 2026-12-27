const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

/**
 * Compute user tier and level from their current points.
 * Matches TaskPlanet-style Bronze / Silver / Gold / Platinum badges.
 */
function calculateTierAndLevel(points = 0) {
  if (points >= 250) return { tier: 'Platinum', level: 4 };
  if (points >= 100) return { tier: 'Gold', level: 3 };
  if (points >= 25) return { tier: 'Silver', level: 2 };
  return { tier: 'Bronze', level: 1 };
}

/**
 * Calculate profile completion percentage shown on the top-right avatar ring.
 */
function calculateProfileCompletion(user) {
  let score = 20; // Base for creating an account
  if (user.displayName && user.displayName.trim().length > 0) score += 10;
  if (user.avatar && user.avatar.trim().length > 0) score += 25;
  if (user.bio && user.bio.trim().length > 0) score += 25;
  if (Array.isArray(user.following) && user.following.length > 0) score += 20;
  return Math.min(100, score);
}

/**
 * User schema — stored strictly in the `users` collection.
 * Note: Assignment requires ONLY two collections: `users` and `posts`.
 */
const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: [true, 'Username is required'],
      unique: true,
      lowercase: true,
      trim: true,
      minlength: [3, 'Username must be at least 3 characters'],
      maxlength: [24, 'Username must be at most 24 characters'],
      match: [/^[a-z0-9_]+$/, 'Username can only contain lowercase letters, numbers, and underscores'],
    },
    displayName: {
      type: String,
      required: [true, 'Display name is required'],
      trim: true,
      maxlength: [40, 'Display name must be at most 40 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email address'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false,
    },
    avatar: {
      type: String,
      default: '',
    },
    bio: {
      type: String,
      default: '',
      maxlength: [160, 'Bio must be at most 160 characters'],
    },
    points: {
      type: Number,
      default: 25,
      min: 0,
    },
    walletBalance: {
      type: Number,
      default: 0,
      min: 0,
    },
    tier: {
      type: String,
      enum: ['Bronze', 'Silver', 'Gold', 'Platinum'],
      default: 'Silver',
    },
    level: {
      type: Number,
      default: 2,
    },
    followers: {
      type: [String], // Usernames of followers
      default: [],
    },
    following: {
      type: [String], // Usernames this user follows
      default: [],
    },
  },
  {
    timestamps: true,
    collection: 'users',
  }
);

userSchema.index({ points: -1, createdAt: 1 });

// Hash password and sync tier/level before saving
userSchema.pre('save', async function preSave(next) {
  if (this.isModified('password')) {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
  }
  if (this.isModified('points') || this.isNew) {
    const { tier, level } = calculateTierAndLevel(this.points);
    this.tier = tier;
    this.level = level;
  }
  next();
});

// Compare raw password against hashed password
userSchema.methods.comparePassword = async function comparePassword(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// Return safe public profile object (never includes password hash)
userSchema.methods.toPublicJSON = function toPublicJSON(includePrivate = false) {
  const base = {
    id: this._id,
    username: this.username,
    displayName: this.displayName,
    avatar: this.avatar || '',
    bio: this.bio || '',
    points: this.points,
    tier: this.tier,
    level: this.level,
    followersCount: this.followers?.length || 0,
    followingCount: this.following?.length || 0,
    profileCompletion: calculateProfileCompletion(this),
    createdAt: this.createdAt,
  };

  if (includePrivate) {
    return {
      ...base,
      email: this.email,
      walletBalance: this.walletBalance || 0,
      followers: this.followers || [],
      following: this.following || [],
    };
  }

  return base;
};

const User = mongoose.model('User', userSchema, 'users');

module.exports = { User, calculateTierAndLevel, calculateProfileCompletion };
