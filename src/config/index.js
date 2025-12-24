const fs = require('fs');
const path = require('path');

function loadConfig() {
  const configPath = path.resolve(__dirname, '../../config/config.json');
  let fileConfig = {};
  try {
    const raw = fs.readFileSync(configPath, 'utf8');
    fileConfig = JSON.parse(raw);
  } catch (err) {
    // if file missing, continue with env
    fileConfig = {};
  }

  const config = {
    port: process.env.PORT ? Number(process.env.PORT) : (fileConfig.port || 3000),
    mongoUri: process.env.MONGO_URI || process.env.MONGOURL || fileConfig.mongoUri,
    redisUrl: process.env.REDIS_URL || process.env.REDISURL || fileConfig.redisUrl,
    jwt: {
      secret: process.env.JWT_SECRET || fileConfig.jwtSecret || 'replace_with_secure_secret',
      expiresIn: process.env.JWT_EXPIRES_IN || (fileConfig.jwt && fileConfig.jwt.expiresIn) || '24h'
    }
  };

  return config;
}

module.exports = loadConfig();
