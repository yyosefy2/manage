require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const { createClient } = require('redis');
const config = require('./config');

const createApp = require('./app');
const PORT = config.port || 3000;

function assertEnv(name) {
  const v = process.env[name];
  if (!v) {
    console.error(`Missing required environment variable: ${name}`);
    process.exit(1);
  }
  return v;
}

async function start() {
  // read from config
  const mongoUri = config.mongoUri;
  const redisUrl = config.redisUrl;

  if (!mongoUri) {
    console.error('MongoDB URI not configured (config.mongoUri / MONGO_URI)');
    process.exit(1);
  }

  if (!redisUrl) {
    console.error('Redis URL not configured (config.redisUrl / REDIS_URL)');
    process.exit(1);
  }

  // connect mongo
  try {
    await mongoose.connect(mongoUri);
    console.log('Connected to MongoDB');
  } catch (err) {
    console.error('Failed to connect to MongoDB:', err.message || err);
    process.exit(1);
  }

  // connect redis
  const redisClient = createClient({ url: redisUrl });
  redisClient.on('error', (err) => console.error('Redis Client Error', err));
  try {
    await redisClient.connect();
    console.log('Connected to Redis');
  } catch (err) {
    console.error('Failed to connect to Redis:', err.message || err);
    process.exit(1);
  }
  const app = createApp();
  app.locals.redis = redisClient;

  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
}

start().catch(err => {
  console.error('Startup error:', err && err.stack ? err.stack : err);
  process.exit(1);
});
