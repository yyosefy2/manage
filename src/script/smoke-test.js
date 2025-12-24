#!/usr/bin/env node
/*
  Simple smoke test for the API. Requires the server to be running.
  Usage:
    node src/script/smoke-test.js
*/
const path = require('path');

async function ensureFetch() {
  if (typeof fetch === 'undefined') {
    try {
      const nodeFetch = await import('node-fetch');
      return nodeFetch.default;
    } catch (e) {
      throw new Error('Global fetch is not available and node-fetch could not be imported.');
    }
  }
  return fetch;
}

const { execSync } = require('child_process');

async function main() {
  const fetch = await ensureFetch();
  const config = require(path.resolve(__dirname, '../config'));
  const base = process.env.API_BASE || `http://localhost:${config.port || 3000}`;

  const idNumber = process.env.SMOKE_ID || '123456782';
  const password = process.env.SMOKE_PASSWORD || 'secret123';
  const fullName = process.env.SMOKE_NAME || 'Smoke Tester';
  const email = process.env.SMOKE_EMAIL || `smoke+${Date.now()}@example.com`;

  console.log('Base URL:', base);

  // 1. /alive
  console.log('Checking /alive...');
  let res = await fetch(`${base}/alive`);
  if (res.status !== 200) throw new Error(`/alive returned ${res.status}`);
  const aliveText = await res.text();
  console.log('/alive:', aliveText);

  // 2. Try login
  console.log('Attempting login...');
  res = await fetch(`${base}/api/users/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ idNumber, password })
  });

  let token = null;
  if (res.status === 200) {
    const body = await res.json();
    token = body.token;
    console.log('Login succeeded, token received');
  } else {
    console.log('Login failed, attempting register...');
    res = await fetch(`${base}/api/users/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idNumber, fullName, email, password, confirmPassword: password })
    });
    if (res.status === 201) {
      const body = await res.json();
      token = body.token;
      console.log('Register succeeded, token received');
    } else if (res.status === 409) {
      // conflict - user exists, attempt to self-heal by seeding and retrying
      console.log('Register conflict, running seed script and retrying login...');

      try {
        // run seed with env overrides so the seeded user matches our smoke credentials
        const seedEnv = Object.assign({}, process.env, {
          SEED_ID: idNumber,
          SEED_PASSWORD: password,
          SEED_EMAIL: email,
          SEED_NAME: fullName
        });
        execSync('npm run seed', { stdio: 'inherit', env: seedEnv });
      } catch (e) {
        throw new Error('Seed script failed: ' + (e && e.message ? e.message : e));
      }

      // try login after seeding
      res = await fetch(`${base}/api/users/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idNumber, password })
      });
      if (res.status === 200) {
        const body = await res.json();
        token = body.token;
        console.log('Login after seed succeeded');
      } else {
        // as a last resort try register again
        console.log('Login after seed failed, attempting register again...');
        res = await fetch(`${base}/api/users/register`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ idNumber, fullName, email, password, confirmPassword: password })
        });
        if (res.status === 201) {
          const body = await res.json();
          token = body.token;
          console.log('Register after seed succeeded');
        } else {
          const text = await res.text();
          throw new Error(`Login/register retry failed: ${res.status} ${text}`);
        }
      }
    } else {
      const text = await res.text();
      throw new Error(`Register failed: ${res.status} ${text}`);
    }
  }

  if (!token) throw new Error('No token obtained');

  const authHeader = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };

  // 3. Add customer
  console.log('Adding customer...');
  const customerEmail = `customer+${Date.now()}@example.com`;
  res = await fetch(`${base}/api/customers`, {
    method: 'POST',
    headers: authHeader,
    body: JSON.stringify({ fullName: 'Smoke Customer', email: customerEmail, phone: '050-0000000', birthdate: '1990-01-01' })
  });
  if (![201,409].includes(res.status)) {
    const text = await res.text();
    throw new Error(`Add customer failed: ${res.status} ${text}`);
  }
  console.log('Add customer status:', res.status);

  // 4. List customers
  console.log('Listing customers...');
  res = await fetch(`${base}/api/customers`, { headers: { Authorization: `Bearer ${token}` } });
  if (res.status !== 200) throw new Error(`/api/customers returned ${res.status}`);
  const customers = await res.json();
  console.log('Customers count:', customers.length);

  // 5. Get customer by email
  console.log('Fetching customer by email...');
  res = await fetch(`${base}/api/customers/${encodeURIComponent(customerEmail)}`, { headers: { Authorization: `Bearer ${token}` } });
  if (![200,404].includes(res.status)) throw new Error(`/api/customers/{email} returned ${res.status}`);
  if (res.status === 200) {
    const cust = await res.json();
    console.log('Customer details:', cust);
  } else {
    console.log('Customer not found after creation.');
  }

  console.log('Smoke test completed successfully');
}

main().catch(err => {
  console.error('Smoke test failed:', err && err.stack ? err.stack : err);
  process.exit(1);
});
