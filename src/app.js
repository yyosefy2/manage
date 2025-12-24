const express = require('express');
const cors = require('cors');

const userRoutes = require('./routes/users');
const customerRoutes = require('./routes/customers');
const swaggerUi = require('swagger-ui-express');
const fs = require('fs');
const yaml = require('js-yaml');

function createApp() {
  const app = express();
  app.use(cors());
  app.use(express.json());

  app.use('/api/users', userRoutes);
  app.use('/api/customers', customerRoutes);

  // serve swagger UI
  try {
    const spec = yaml.load(fs.readFileSync('../swagger.yaml', 'utf8'));
    app.use('/docs', swaggerUi.serve, swaggerUi.setup(spec));
  } catch (e) {
    console.warn('Could not load swagger.yaml for UI at /docs:', e && e.message ? e.message : e);
  }

  // health endpoint
  app.get('/alive', (req, res) => {
    res.status(200).send('{"status":"alive"}');
  });

  // Default no route matched -> 404
  app.use((req, res) => {
    res.status(404).json({ error: `url ${req.originalUrl} not found` });
  });

  // Global error handler
  app.use((err, req, res, next) => {
    console.error(`Global error caught: ${JSON.stringify(err)}`);
    res.status(500).json({ error: err.message });
  });

  return app;
}

module.exports = createApp;
