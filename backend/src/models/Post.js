const mongoose = require('mongoose');

/**
 * Embedded sub-schema for likes inside a post document.
 * Stores usernames explicitly as required by the assignment.
 */
const likeSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    username: {
      type: String,
      required: true,
    },
    displayName: {
      type: String,
      required: true,
    },
    avatar: {
      type: String,
      default: '',
    },
    likedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

/**
 * Embedded sub-schema for comments inside a post document.
 * Keeping comments embedded ensures strictly ONLY two collections (`users` & `posts`).
 */
const commentSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    username: {
      type: String,
      required: true,
    },
    displayName: {
      type: String,
      required: true,
    },
    avatar: {
      type: String,
      default: '',
    },
    text: {
      type: String,
      required: [true, 'Comment text cannot be empty'],
      trim: true,
      maxlength: [600, 'Comment must be at most 600 characters'],
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: true }
);

/**
 * Post schema — stored strictly in the `posts` collection.
 */
const postSchema = new mongoose.Schema(
  {
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    authorUsername: {
      type: String,
      required: true,
      index: true,
    },
    authorDisplayName: {
      type: String,
      required: true,
    },
    authorAvatar: {
      type: String,
      default: '',
    },
    authorTier: {
      type: String,
      enum: ['Bronze', 'Silver', 'Gold', 'Platinum'],
      default: 'Silver',
    },
    authorLevel: {
      type: Number,
      default: 2,
    },
    text: {
      type: String,
      trim: true,
      default: '',
      maxlength: [2000, 'Post text must be at most 2000 characters'],
    },
    image: {
      type: String,
      default: '',
    },
    isBoosted: {
      type: Boolean,
      default: false,
    },
    likes: {
      type: [likeSchema],
      default: [],
    },
    likesCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    comments: {
      type: [commentSchema],
      default: [],
    },
    commentsCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    sharesCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    sharedBy: {
      type: [String], // Usernames of users who shared this post
      default: [],
    },
  },
  {
    timestamps: true,
    collection: 'posts',
  }
);

// Require at least text OR image (neither field is individually mandatory)
postSchema.pre('validate', function validateContent(next) {
  const hasText = Boolean(this.text && this.text.trim().length > 0);
  const hasImage = Boolean(this.image && this.image.trim().length > 0);

  if (!hasText && !hasImage) {
    this.invalidate('text', 'A post must contain text, an image, or both.');
  }
  next();
});

// Keep denormalized counters in sync with embedded arrays
postSchema.pre('save', function syncCounts(next) {
  this.likesCount = Array.isArray(this.likes) ? this.likes.length : 0;
  this.commentsCount = Array.isArray(this.comments) ? this.comments.length : 0;
  next();
});

// Indexes for fast feed sorting and pagination
postSchema.index({ isBoosted: -1, createdAt: -1 });
postSchema.index({ likesCount: -1, createdAt: -1 });
postSchema.index({ commentsCount: -1, createdAt: -1 });
postSchema.index({ sharesCount: -1, createdAt: -1 });
postSchema.index({ createdAt: -1 });

const Post = mongoose.model('Post', postSchema, 'posts');

module.exports = { Post };
