const mongoose = require('mongoose');

let mongoMemoryServer = null;

const connectDB = async () => {
  try {
    let mongoUri = process.env.MONGODB_URI;

    let isMemoryServerNeeded = !mongoUri || mongoUri.includes('YOUR_PASSWORD');

    if (isMemoryServerNeeded) {
      console.log('⚡ MONGODB_URI is missing or placeholder. Launching in-memory MongoDB server...');
      const { MongoMemoryServer } = require('mongodb-memory-server');
      mongoMemoryServer = await MongoMemoryServer.create({
        instance: { dbName: 'flowforge_db' },
      });
      mongoUri = mongoMemoryServer.getUri();
      console.log(`✅ MongoDB Memory Server running at: ${mongoUri}`);
    }

    try {
      await mongoose.connect(mongoUri);
    } catch (connErr) {
      if (!isMemoryServerNeeded) {
        console.warn(`⚠️ Cloud MongoDB connection failed (${connErr.message}). Falling back to MongoMemoryServer...`);
        const { MongoMemoryServer } = require('mongodb-memory-server');
        mongoMemoryServer = await MongoMemoryServer.create({
          instance: { dbName: 'flowforge_db' },
        });
        mongoUri = mongoMemoryServer.getUri();
        await mongoose.connect(mongoUri);
      } else {
        throw connErr;
      }
    }

    console.log(`🚀 MongoDB Connected Successfully: ${mongoose.connection.host}`);
    return mongoUri;
  } catch (error) {
    console.error('❌ MongoDB Connection Error:', error.message);
    process.exit(1);
  }
};

module.exports = connectDB;
