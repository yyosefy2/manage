const express = require('express');
const bcrypt = require('bcrypt');
const { v4: uuidv4 } = require('uuid');
const User = require('../mongodb/models/user');
const { registerSchema, loginSchema } = require('../validation');
const jwt = require('jsonwebtoken');
const config = require('../config');

const router = express.Router();

// register
router.post('/register', async (req, res) => {
  const { error, value } = registerSchema.validate(req.body);
  if (error) return res.status(400).json({ error: error.message });

  const existing = await User.findOne({ idNumber: value.idNumber });
  if (existing) return res.status(409).json({ error: 'User already exists' });

  const hash = await bcrypt.hash(value.password, 10);
  const user = new User({ idNumber: value.idNumber, fullName: value.fullName, email: value.email, passwordHash: hash });
  await user.save();

  // create JWT and return
  const token = jwt.sign({ id: user._id.toString(), email: user.email }, config.jwt.secret, { expiresIn: config.jwt.expiresIn });
  res.status(201).json({ token });
});

// login
router.post('/login', async (req, res) => {
  const { error, value } = loginSchema.validate(req.body);
  if (error) return res.status(400).json({ error: error.message });

  const user = await User.findOne({ idNumber: value.idNumber });
  if (!user) return res.status(401).json({ error: 'Invalid credentials' });

  const ok = await user.verifyPassword(value.password);
  if (!ok) return res.status(401).json({ error: 'Invalid credentials' });

  // create JWT and return
  const token = jwt.sign({ id: user._id.toString(), email: user.email }, config.jwt.secret, { expiresIn: config.jwt.expiresIn });
  res.json({ token });
});

module.exports = router;
