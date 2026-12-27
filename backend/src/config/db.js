const dns = require('dns');
const mongoose = require('mongoose');

// Use public DNS resolvers so MongoDB Atlas mongodb+srv:// SRV lookups work reliably on Windows/ISPs
dns.setServers(['1.1.1.1', '8.8.8.8']);

/**
 * Connect to MongoDB using Mongoose.
 * Enforces autoIndex so sorting/lookup indexes on `users` and `posts` are ready.
 */
async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('MONGODB_URI is not defined in environment variables.');
  }

  mongoose.set('strictQuery', true);

  await mongoose.connect(uri, {
    autoIndex: true,
    serverSelectionTimeoutMS: 10000,
  });

  console.log(`MongoDB connected: ${mongoose.connection.host}/${mongoose.connection.name}`);
}

module.exports = connectDB;
