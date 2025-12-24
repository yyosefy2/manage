const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const request = require('supertest');
const createApp = require('../src/app');
const RedisMock = require('./redisMock');

let mongod;
let app;
let redis;

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  const uri = mongod.getUri();
  await mongoose.connect(uri);
  redis = new RedisMock();
  app = createApp();
  app.locals.redis = redis;
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongod.stop();
});

test('register, login, add and list customer flow', async () => {
  // register (returns token)
  const reg = await request(app).post('/api/users/register').send({ idNumber: '123456782', fullName: 'Test User', email: 'u@example.com', password: 'secret123', confirmPassword: 'secret123' });
  expect(reg.status).toBe(201);
  const token = reg.body.token;
  expect(token).toBeDefined();

  // add customer
  const add = await request(app).post('/api/customers').set('Authorization', `Bearer ${token}`).send({ fullName: 'Bob', email: 'bob@example.com', phone: '050', birthdate: '1990-01-01' });
  expect([201,409]).toContain(add.status);

  // list
  const list = await request(app).get('/api/customers').set('Authorization', `Bearer ${token}`);
  expect(list.status).toBe(200);
  expect(Array.isArray(list.body)).toBe(true);
});
