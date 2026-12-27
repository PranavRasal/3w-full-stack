const express = require('express');
const { User } = require('../models/User');
const { Post } = require('../models/Post');
const { requireAuth, optionalAuth } = require('../middleware/auth');

const router = express.Router();

/**
 * GET /api/users/leaderboard
 * Return top users sorted by points from the `users` collection.
 */
router.get('/leaderboard', optionalAuth, async (req, res, next) => {
  try {
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 20));
    const users = await User.find().sort({ points: -1, createdAt: 1 }).limit(limit);

    // Count posts per user from the `posts` collection
    const postCounts = await Post.aggregate([
      { $group: { _id: '$authorUsername', count: { $sum: 1 } } },
    ]);
    const postCountMap = new Map(postCounts.map((item) => [item._id, item.count]));

    const leaderboard = users.map((u, idx) => ({
      rank: idx + 1,
      ...u.toPublicJSON(false),
      postsCount: postCountMap.get(u.username) || 0,
      isFollowing: req.user ? (req.user.following || []).includes(u.username) : false,
      isSelf: req.user ? req.user.username === u.username : false,
    }));

    return res.json({ leaderboard });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/users/tasks
 * Compute live task progress strictly from `users` & `posts` collections (no extra collections!).
 */
router.get('/tasks', optionalAuth, async (req, res, next) => {
  try {
    const [totalUsers, totalPosts] = await Promise.all([
      User.countDocuments(),
      Post.countDocuments(),
    ]);

    const currentUser = req.user;
    let userPostsCount = 0;
    let userLikesCount = 0;
    let userCommentsCount = 0;
    let userSharesCount = 0;

    if (currentUser) {
      const [postsMade, likesGiven, commentsMade, sharesMade] = await Promise.all([
        Post.countDocuments({ authorUsername: currentUser.username }),
        Post.countDocuments({ 'likes.username': currentUser.username }),
        Post.countDocuments({ 'comments.username': currentUser.username }),
        Post.countDocuments({ sharedBy: currentUser.username }),
      ]);
      userPostsCount = postsMade;
      userLikesCount = likesGiven;
      userCommentsCount = commentsMade;
      userSharesCount = sharesMade;
    }

    const tasks = [
      {
        id: 'create-post',
        title: 'Publish your first post',
        description: 'Share text, an image, or both with the community.',
        reward: 10,
        progress: Math.min(1, userPostsCount),
        target: 1,
        completed: userPostsCount >= 1,
      },
      {
        id: 'like-posts',
        title: 'Like 3 community posts',
        description: 'Support creators by tapping the heart icon.',
        reward: 15,
        progress: Math.min(3, userLikesCount),
        target: 3,
        completed: userLikesCount >= 3,
      },
      {
        id: 'comment-posts',
        title: 'Drop 2 thoughtful comments',
        description: 'Join conversations directly inside the feed.',
        reward: 10,
        progress: Math.min(2, userCommentsCount),
        target: 2,
        completed: userCommentsCount >= 2,
      },
      {
        id: 'follow-creators',
        title: 'Follow 2 creators',
        description: 'Build your personalized For You feed.',
        reward: 10,
        progress: Math.min(2, currentUser?.following?.length || 0),
        target: 2,
        completed: (currentUser?.following?.length || 0) >= 2,
      },
      {
        id: 'share-post',
        title: 'Share a post with friends',
        description: 'Copy or share any post link from the feed.',
        reward: 5,
        progress: Math.min(1, userSharesCount),
        target: 1,
        completed: userSharesCount >= 1,
      },
    ];

    return res.json({
      tasks,
      stats: {
        totalUsers,
        totalPosts,
        userPostsCount,
        userLikesCount,
        userCommentsCount,
        userSharesCount,
      },
    });
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/users/:username/follow
 * Toggle following a creator by username.
 */
router.post('/:username/follow', requireAuth, async (req, res, next) => {
  try {
    const targetUsername = String(req.params.username).trim().toLowerCase();
    const currentUser = req.user;

    if (targetUsername === currentUser.username) {
      return res.status(400).json({ message: 'You cannot follow yourself.' });
    }

    const targetUser = await User.findOne({ username: targetUsername });
    if (!targetUser) {
      return res.status(404).json({ message: 'User not found.' });
    }

    const isAlreadyFollowing = currentUser.following.includes(targetUsername);
    if (isAlreadyFollowing) {
      currentUser.following = currentUser.following.filter((u) => u !== targetUsername);
      targetUser.followers = targetUser.followers.filter((u) => u !== currentUser.username);
    } else {
      currentUser.following.push(targetUsername);
      if (!targetUser.followers.includes(currentUser.username)) {
        targetUser.followers.push(currentUser.username);
      }
    }

    await Promise.all([currentUser.save(), targetUser.save()]);

    return res.json({
      message: isAlreadyFollowing
        ? `Unfollowed @${targetUsername}`
        : `Following @${targetUsername}!`,
      isFollowing: !isAlreadyFollowing,
      targetUsername,
      followersCount: targetUser.followers.length,
      user: currentUser.toPublicJSON(true),
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
