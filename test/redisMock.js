class RedisMock {
  constructor() { this.store = new Map(); }
  async connect() { return; }
  async disconnect() { return; }
  async get(k) { return this.store.get(k) || null; }
  async setEx(k, ttl, v) { this.store.set(k, v); }
}

module.exports = RedisMock;
