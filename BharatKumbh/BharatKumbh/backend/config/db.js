
const mongoose = require('mongoose');

module.exports = async () => {
  const mongoURI = process.env.MONGO_URI;

  if (!mongoURI) {
    throw new Error('MONGO_URI is missing from environment variables');
  }

  await mongoose.connect(mongoURI);
  console.log('MongoDB connected successfully');
};
