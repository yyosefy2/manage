require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const path = require('path');

const config = require(path.resolve(__dirname, '../config'));
const User = require('../mongodb/models/user');
const Customer = require('../mongodb/models/customer');

async function run() {
  const mongoUri = config.mongoUri;
  if (!mongoUri) {
    console.error('MongoDB URI not configured. Set MONGO_URI or update config/config.json');
    process.exit(1);
  }

  await mongoose.connect(mongoUri);
  console.log('Connected to MongoDB for seeding');

  // clear collections
  try {
    await User.deleteMany({});
    await Customer.deleteMany({});
    console.log('Cleared users and customers collections');
  } catch (err) {
    console.error('Error clearing collections', err);
  }

  // create a default user
  const seedId = process.env.SEED_ID || '123456782';
  const seedName = process.env.SEED_NAME || 'Seed User';
  const seedEmail = process.env.SEED_EMAIL || 'seed@example.com';
  const seedPassword = process.env.SEED_PASSWORD || 'password123';

  const passwordHash = await bcrypt.hash(seedPassword, 10);
  const user = new User({ idNumber: seedId, fullName: seedName, email: seedEmail, passwordHash });
  await user.save();
  console.log('Created seed user:', { idNumber: seedId, fullName: seedName, email: seedEmail, password: seedPassword });

  await mongoose.disconnect();
  console.log('Seeding complete');
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});
