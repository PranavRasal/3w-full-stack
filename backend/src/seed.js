require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const { User } = require('./models/User');
const { Post } = require('./models/Post');

const DEMO_USERS = [
  {
    username: 'k4jou',
    displayName: 'Sravani Kakani',
    email: 'sravani@demo.taskplanet.app',
    password: 'Password@123',
    avatar: 'https://images.unsplash.com/photo-1518895949257-7621c3c786d7?auto=format&fit=crop&w=240&q=80',
    bio: 'Community creator sharing positive vibes every day.',
    points: 185,
  },
  {
    username: 'ebenezo8id',
    displayName: 'Abel Ebenezer',
    email: 'abel@demo.taskplanet.app',
    password: 'Password@123',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=240&q=80',
    bio: 'Full-stack learner and weekend photographer.',
    points: 72,
  },
  {
    username: 'sonuthevof',
    displayName: 'Sunil Verma',
    email: 'sunil@demo.taskplanet.app',
    password: 'Password@123',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=240&q=80',
    bio: 'Exploring tech, travel, and daily social tasks.',
    points: 60,
  },
  {
    username: 'ananya_dev',
    displayName: 'Ananya Sharma',
    email: 'ananya@demo.taskplanet.app',
    password: 'Password@123',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=240&q=80',
    bio: 'Building clean React UIs and loving dark mode.',
    points: 270,
  },
  {
    username: 'rohit_clicks',
    displayName: 'Rohit Nair',
    email: 'rohit@demo.taskplanet.app',
    password: 'Password@123',
    avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=240&q=80',
    bio: 'Chasing sunsets and coffee across India.',
    points: 45,
  },
];

async function seed() {
  await connectDB();

  console.log('Seeding demo users...');
  const userMap = {};

  for (const data of DEMO_USERS) {
    let user = await User.findOne({ username: data.username });
    if (!user) {
      user = await User.create(data);
    }
    userMap[data.username] = user;
  }

  const existingPosts = await Post.countDocuments();
  if (existingPosts > 0) {
    console.log(`Database already has ${existingPosts} posts. Skipping post seed.`);
    await mongoose.disconnect();
    return;
  }

  const now = Date.now();
  const sravani = userMap.k4jou;
  const abel = userMap.ebenezo8id;
  const sunil = userMap.sonuthevof;
  const ananya = userMap.ananya_dev;
  const rohit = userMap.rohit_clicks;

  const demoPosts = [
    {
      author: sravani._id,
      authorUsername: sravani.username,
      authorDisplayName: sravani.displayName,
      authorAvatar: sravani.avatar,
      authorTier: sravani.tier,
      authorLevel: sravani.level,
      text: 'Hlooo Guysss🤗 Hope everyone is having an awesome week!',
      image: '',
      isBoosted: true,
      likes: [
        { userId: abel._id, username: abel.username, displayName: abel.displayName, avatar: abel.avatar },
        { userId: sunil._id, username: sunil.username, displayName: sunil.displayName, avatar: sunil.avatar },
        { userId: ananya._id, username: ananya.username, displayName: ananya.displayName, avatar: ananya.avatar },
        { userId: rohit._id, username: rohit.username, displayName: rohit.displayName, avatar: rohit.avatar },
      ],
      comments: [
        {
          userId: abel._id,
          username: abel.username,
          displayName: abel.displayName,
          avatar: abel.avatar,
          text: 'Hello Sravani! Having a great day here 🙌',
          createdAt: new Date(now - 3 * 24 * 60 * 60 * 1000),
        },
        {
          userId: ananya._id,
          username: ananya.username,
          displayName: ananya.displayName,
          avatar: ananya.avatar,
          text: 'Hii! Loving the positive energy on the feed ✨',
          createdAt: new Date(now - 2 * 24 * 60 * 60 * 1000),
        },
      ],
      sharesCount: 2,
      sharedBy: [ananya.username, rohit.username],
      createdAt: new Date(now - 4 * 24 * 60 * 60 * 1000),
    },
    {
      author: abel._id,
      authorUsername: abel.username,
      authorDisplayName: abel.displayName,
      authorAvatar: abel.avatar,
      authorTier: abel.tier,
      authorLevel: abel.level,
      text: 'Happy Sunday to everyone.',
      image: '',
      isBoosted: false,
      likes: [],
      comments: [],
      sharesCount: 0,
      sharedBy: [],
      createdAt: new Date(now - 2 * 60 * 1000),
    },
    {
      author: ananya._id,
      authorUsername: ananya.username,
      authorDisplayName: ananya.displayName,
      authorAvatar: ananya.avatar,
      authorTier: ananya.tier,
      authorLevel: ananya.level,
      text: 'Midnight coding session complete 🚀 Clean dark UI feels so crisp!',
      image: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=900&q=80',
      isBoosted: false,
      likes: [
        { userId: sravani._id, username: sravani.username, displayName: sravani.displayName, avatar: sravani.avatar },
        { userId: sunil._id, username: sunil.username, displayName: sunil.displayName, avatar: sunil.avatar },
        { userId: rohit._id, username: rohit.username, displayName: rohit.displayName, avatar: rohit.avatar },
      ],
      comments: [
        {
          userId: sunil._id,
          username: sunil.username,
          displayName: sunil.displayName,
          avatar: sunil.avatar,
          text: 'That setup looks super clean!',
          createdAt: new Date(now - 40 * 60 * 1000),
        },
      ],
      sharesCount: 5,
      sharedBy: [sravani.username, sunil.username, abel.username],
      createdAt: new Date(now - 3 * 60 * 60 * 1000),
    },
    {
      author: rohit._id,
      authorUsername: rohit.username,
      authorDisplayName: rohit.displayName,
      authorAvatar: rohit.avatar,
      authorTier: rohit.tier,
      authorLevel: rohit.level,
      text: '',
      image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=900&q=80',
      isBoosted: false,
      likes: [
        { userId: sravani._id, username: sravani.username, displayName: sravani.displayName, avatar: sravani.avatar },
        { userId: ananya._id, username: ananya.username, displayName: ananya.displayName, avatar: ananya.avatar },
      ],
      comments: [
        {
          userId: rohit._id,
          username: rohit.username,
          displayName: rohit.displayName,
          avatar: rohit.avatar,
          text: 'Image-only post check — sunset vibes 🌅',
          createdAt: new Date(now - 10 * 60 * 60 * 1000),
        },
      ],
      sharesCount: 3,
      sharedBy: [ananya.username],
      createdAt: new Date(now - 12 * 60 * 60 * 1000),
    },
    {
      author: sunil._id,
      authorUsername: sunil.username,
      authorDisplayName: sunil.displayName,
      authorAvatar: sunil.avatar,
      authorTier: sunil.tier,
      authorLevel: sunil.level,
      text: 'Just reached Silver Tier! Who else is completing their daily social tasks today?',
      image: '',
      isBoosted: false,
      likes: [
        { userId: abel._id, username: abel.username, displayName: abel.displayName, avatar: abel.avatar },
      ],
      comments: [],
      sharesCount: 1,
      sharedBy: [abel.username],
      createdAt: new Date(now - 5 * 60 * 1000),
    },
  ];

  await Post.insertMany(
    demoPosts.map((p) => ({
      ...p,
      likesCount: p.likes.length,
      commentsCount: p.comments.length,
    }))
  );

  console.log(`Seeded ${DEMO_USERS.length} users and ${demoPosts.length} posts into MongoDB.`);
  console.log('Demo login: ananya@demo.taskplanet.app / Password@123');
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
