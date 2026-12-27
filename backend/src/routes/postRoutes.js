const express = require('express');
const { Post } = require('../models/Post');
const { User, calculateTierAndLevel } = require('../models/User');
const { requireAuth, optionalAuth } = require('../middleware/auth');
const { isValidImageString } = require('../middleware/errorHandler');

const router = express.Router();

/**
 * Helper to award or deduct points on a user and keep tier/level accurate.
 */
async function adjustUserPoints(userId, delta) {
  const user = await User.findById(userId);
  if (!user) return null;

  user.points = Math.max(0, (user.points || 0) + delta);
  const { tier, level } = calculateTierAndLevel(user.points);
  user.tier = tier;
  user.level = level;
  await user.save();
  return user;
}

/**
 * Format a post document for the frontend with viewer-specific flags
 * (`isLiked`, `isFollowingAuthor`, `hasCompletedPromo`, `promoCount`).
 */
function serializePost(post, currentUser) {
  const obj = typeof post.toObject === 'function' ? post.toObject() : post;
  const currentUsername = currentUser?.username;

  const likes = Array.isArray(obj.likes) ? obj.likes : [];
  const comments = Array.isArray(obj.comments) ? obj.comments : [];
  const sharedBy = Array.isArray(obj.sharedBy) ? obj.sharedBy : [];

  const likedUsernames = new Set(likes.map((l) => l.username));
  const commentedUsernames = new Set(comments.map((c) => c.username));

  let promoCompletedUsers = 0;
  for (const uname of likedUsernames) {
    if (commentedUsernames.has(uname)) {
      promoCompletedUsers += 1;
    }
  }

  return {
    _id: obj._id,
    author: obj.author,
    authorUsername: obj.authorUsername,
    authorDisplayName: obj.authorDisplayName,
    authorAvatar: obj.authorAvatar || '',
    authorTier: obj.authorTier || 'Silver',
    authorLevel: obj.authorLevel || 2,
    text: obj.text || '',
    image: obj.image || '',
    isBoosted: Boolean(obj.isBoosted),
    likes,
    likedByUsernames: likes.map((l) => l.username),
    likesCount: obj.likesCount ?? likes.length,
    comments,
    commentsCount: obj.commentsCount ?? comments.length,
    sharesCount: obj.sharesCount || 0,
    sharedBy,
    promoCount: Math.min(15, promoCompletedUsers),
    promoGoal: 15,
    isLiked: currentUsername ? likedUsernames.has(currentUsername) : false,
    hasCommented: currentUsername ? commentedUsernames.has(currentUsername) : false,
    isFollowingAuthor: currentUser
      ? (currentUser.following || []).includes(obj.authorUsername)
      : false,
    isOwner: currentUsername ? obj.authorUsername === currentUsername : false,
    createdAt: obj.createdAt,
    updatedAt: obj.updatedAt,
  };
}

/**
 * GET /api/posts
 * Public paginated feed with tab filters:
 * - all (default): Boosted first, then newest
 * - for-you: Followed authors first (when signed in), then boosted + engagement + recent
 * - most-liked: Highest likesCount first
 * - most-commented: Highest commentsCount first
 * - most-shared: Highest sharesCount first
 */
router.get('/', optionalAuth, async (req, res, next) => {
  try {
    const filter = String(req.query.filter || 'all').toLowerCase();
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(30, Math.max(1, parseInt(req.query.limit, 10) || 10));
    const search = String(req.query.search || '').trim();
    const authorUsername = String(req.query.author || '').trim().toLowerCase();
    const skip = (page - 1) * limit;

    const query = {};
    if (authorUsername) {
      query.authorUsername = authorUsername;
    }
    if (search) {
      const regex = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      query.$or = [
        { text: regex },
        { authorDisplayName: regex },
        { authorUsername: regex },
      ];
    }

    let posts = [];
    let total = 0;

    if (filter === 'for-you') {
      const followed = req.user?.following || [];
      total = await Post.countDocuments(query);

      posts = await Post.aggregate([
        { $match: query },
        {
          $addFields: {
            isFollowed: {
              $cond: [{ $in: ['$authorUsername', followed] }, 1, 0],
            },
            engagementScore: {
              $add: [
                { $multiply: ['$likesCount', 2] },
                { $multiply: ['$commentsCount', 3] },
                { $multiply: ['$sharesCount', 4] },
                { $cond: ['$isBoosted', 8, 0] },
              ],
            },
          },
        },
        { $sort: { isFollowed: -1, engagementScore: -1, createdAt: -1 } },
        { $skip: skip },
        { $limit: limit },
      ]);
    } else {
      let sort = { isBoosted: -1, createdAt: -1 };
      if (filter === 'most-liked') {
        sort = { likesCount: -1, createdAt: -1 };
      } else if (filter === 'most-commented') {
        sort = { commentsCount: -1, createdAt: -1 };
      } else if (filter === 'most-shared') {
        sort = { sharesCount: -1, createdAt: -1 };
      }

      [posts, total] = await Promise.all([
        Post.find(query).sort(sort).skip(skip).limit(limit).lean(),
        Post.countDocuments(query),
      ]);
    }

    const totalPages = Math.max(1, Math.ceil(total / limit));

    return res.json({
      posts: posts.map((post) => serializePost(post, req.user)),
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasMore: page < totalPages,
      },
    });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/posts/:id
 * Fetch a single post by ID.
 */
router.get('/:id', optionalAuth, async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id).lean();
    if (!post) {
      return res.status(404).json({ message: 'Post not found.' });
    }
    return res.json({ post: serializePost(post, req.user) });
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/posts
 * Create a new post with text, image, or both.
 * Awards +10 points to the author.
 */
router.post('/', requireAuth, async (req, res, next) => {
  try {
    const { text = '', image = '', isBoosted = false } = req.body;
    const cleanText = String(text || '').trim();
    const cleanImage = String(image || '').trim();

    if (!cleanText && !cleanImage) {
      return res.status(400).json({ message: 'Please write something or attach an image to post.' });
    }

    if (cleanImage && !isValidImageString(cleanImage)) {
      return res.status(400).json({
        message: 'Invalid image format. Please upload a PNG/JPG/WebP image or provide an http(s) URL.',
      });
    }

    const author = req.user;
    const post = await Post.create({
      author: author._id,
      authorUsername: author.username,
      authorDisplayName: author.displayName,
      authorAvatar: author.avatar || '',
      authorTier: author.tier,
      authorLevel: author.level,
      text: cleanText,
      image: cleanImage,
      isBoosted: Boolean(isBoosted),
    });

    const updatedUser = await adjustUserPoints(author._id, 10);

    // Keep tier badge in sync on the newly created post
    if (updatedUser && (updatedUser.tier !== post.authorTier || updatedUser.level !== post.authorLevel)) {
      post.authorTier = updatedUser.tier;
      post.authorLevel = updatedUser.level;
      await post.save();
    }

    return res.status(201).json({
      message: 'Post published! +10 Pts earned',
      post: serializePost(post, updatedUser || author),
      user: updatedUser ? updatedUser.toPublicJSON(true) : author.toPublicJSON(true),
      pointsEarned: 10,
    });
  } catch (err) {
    next(err);
  }
});

/**
 * DELETE /api/posts/:id
 * Delete a post owned by the current user.
 */
router.delete('/:id', requireAuth, async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ message: 'Post not found.' });
    }
    if (post.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You can only delete your own posts.' });
    }

    await post.deleteOne();
    return res.json({ message: 'Post deleted.' });
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/posts/:id/like
 * Toggle like/unlike on a post. Stores liker username directly in the post document.
 * Awards +5 points on like (and deducts -5 on unlike).
 */
router.post('/:id/like', requireAuth, async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ message: 'Post not found.' });
    }

    const user = req.user;
    const existingIndex = post.likes.findIndex((l) => l.username === user.username);
    let action = 'liked';
    let pointsDelta = 5;

    if (existingIndex >= 0) {
      post.likes.splice(existingIndex, 1);
      action = 'unliked';
      pointsDelta = -5;
    } else {
      post.likes.push({
        userId: user._id,
        username: user.username,
        displayName: user.displayName,
        avatar: user.avatar || '',
        likedAt: new Date(),
      });
    }

    await post.save();
    const updatedUser = await adjustUserPoints(user._id, pointsDelta);

    // Reward author modestly when someone else likes their post
    if (post.author.toString() !== user._id.toString()) {
      await adjustUserPoints(post.author, action === 'liked' ? 2 : -2);
    }

    return res.json({
      message: action === 'liked' ? 'Post liked! +5 Pts' : 'Like removed',
      action,
      pointsDelta,
      post: serializePost(post, updatedUser || user),
      user: updatedUser ? updatedUser.toPublicJSON(true) : user.toPublicJSON(true),
    });
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/posts/:id/comments
 * Add a comment to a post. Saves commenter username in the post document.
 * Awards +5 points for commenting.
 */
router.post('/:id/comments', requireAuth, async (req, res, next) => {
  try {
    const text = String(req.body.text || '').trim();
    if (!text) {
      return res.status(400).json({ message: 'Comment text cannot be empty.' });
    }

    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ message: 'Post not found.' });
    }

    const user = req.user;
    post.comments.push({
      userId: user._id,
      username: user.username,
      displayName: user.displayName,
      avatar: user.avatar || '',
      text: text.slice(0, 600),
      createdAt: new Date(),
    });

    await post.save();
    const updatedUser = await adjustUserPoints(user._id, 5);

    return res.status(201).json({
      message: 'Comment added! +5 Pts',
      pointsEarned: 5,
      post: serializePost(post, updatedUser || user),
      user: updatedUser ? updatedUser.toPublicJSON(true) : user.toPublicJSON(true),
    });
  } catch (err) {
    next(err);
  }
});

/**
 * DELETE /api/posts/:id/comments/:commentId
 * Allow comment owner or post owner to delete a comment.
 */
router.delete('/:id/comments/:commentId', requireAuth, async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ message: 'Post not found.' });
    }

    const comment = post.comments.id(req.params.commentId);
    if (!comment) {
      return res.status(404).json({ message: 'Comment not found.' });
    }

    const isCommentOwner = comment.userId.toString() === req.user._id.toString();
    const isPostOwner = post.author.toString() === req.user._id.toString();
    if (!isCommentOwner && !isPostOwner) {
      return res.status(403).json({ message: 'You cannot delete this comment.' });
    }

    comment.deleteOne();
    await post.save();

    return res.json({
      message: 'Comment deleted.',
      post: serializePost(post, req.user),
    });
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/posts/:id/share
 * Record a share event on a post. Stores username when authenticated.
 */
router.post('/:id/share', optionalAuth, async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ message: 'Post not found.' });
    }

    post.sharesCount = (post.sharesCount || 0) + 1;
    let updatedUser = req.user;
    let earned = 0;

    if (req.user && !post.sharedBy.includes(req.user.username)) {
      post.sharedBy.push(req.user.username);
      updatedUser = await adjustUserPoints(req.user._id, 2);
      earned = 2;
    }

    await post.save();

    return res.json({
      message: earned > 0 ? 'Link copied! +2 Pts earned' : 'Post link copied!',
      pointsEarned: earned,
      post: serializePost(post, updatedUser),
      user: updatedUser ? updatedUser.toPublicJSON(true) : undefined,
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
