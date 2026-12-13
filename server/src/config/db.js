const mongoose = require('mongoose');

function getMongoUri() {
  const mongoUri = process.env.MONGO_URI;

  if (!mongoUri) {
    throw new Error('MONGO_URI must be set.');
  }

  let parsedUri;
  try {
    parsedUri = new URL(mongoUri);
  } catch {
    throw new Error('MONGO_URI must be a valid MongoDB connection URI.');
  }

  if (
    !['mongodb:', 'mongodb+srv:'].includes(parsedUri.protocol) ||
    !parsedUri.hostname
  ) {
    throw new Error('MONGO_URI must be a valid MongoDB connection URI.');
  }

  return mongoUri;
}

async function connectToDatabase() {
  await mongoose.connect(getMongoUri());
}

module.exports = { connectToDatabase, getMongoUri };
