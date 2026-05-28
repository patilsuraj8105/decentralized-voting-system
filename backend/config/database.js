const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

let mongod = null;

const connectDB = async () => {
  try {
    console.log('🔌 Connecting to MongoDB...');
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 4000
    });

    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);

    // Create default admin user if not exists
    await createDefaultAdmin();
  } catch (error) {
    console.log(`⚠️ Primary Database connection failed: ${error.message}`);
    console.log('🔄 Starting In-Memory MongoDB Server fallback...');
    try {
      mongod = await MongoMemoryServer.create({
        instance: {
          launchTimeout: 60000
        }
      });
      const uri = mongod.getUri();

      const conn = await mongoose.connect(uri);
      console.log(`✅ In-Memory MongoDB Connected: ${conn.connection.host}`);

      // Create default admin user if not exists
      await createDefaultAdmin();
    } catch (fallbackError) {
      console.error(`❌ Fallback Error: ${fallbackError.message}`);
      process.exit(1);
    }
  }
};

const createDefaultAdmin = async () => {
  try {
    const User = require('../models/User');

    const adminExists = await User.findOne({ role: 'admin' });

    if (!adminExists) {
      await User.create({
        username: 'admin',
        password: '123',
        role: 'admin',
        region: {
          state: 'System',
          district: 'System',
          constituency: 'System'
        }
      });
      console.log('✅ Default admin user created (username: admin, password: 123)');
    }
  } catch (error) {
    console.error('Error creating default admin:', error.message);
  }
};

module.exports = connectDB;
