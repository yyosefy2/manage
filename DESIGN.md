# Customer Management Backend - Design Document

Overview
- Backend-only service to manage customers per user.
- Uses MongoDB for primary data storage and Redis for session storage / caching.

High-level Architecture
- Express.js API server
- MongoDB (Mongoose) stores Users and Customers
- Redis stores session tokens -> userId mapping and can be used for caching queries

Models / Schema
- User
  - Fields: idNumber (string, unique, indexed), fullName, email, passwordHash
  - Indexing: unique index on `idNumber` to enforce user identification uniqueness and speed lookups.

- Customer
  - Fields: owner (ObjectId -> User), fullName, email, phone, birthdate
  - Indexing:
    - compound unique index on { owner, email } to ensure users cannot create customers with duplicate emails.
    - index on `owner` to quickly query a user's customers.
    - index on `fullName` to support name searches / sorting.

Relationships
- Customer.owner references User._id. This is a many-to-one relationship (many customers per user).

Consistency and Constraints
- Unique email per owner is enforced with a MongoDB unique compound index ({ owner: 1, email: 1 }).
- Email values are not globally unique (two different users may have customers with the same email) — if global uniqueness is desired, add a global unique index on `email`.
- For transactional operations that span multiple documents (rare in current scope), use MongoDB transactions (replica set required).

Indexing Strategy
- Use the following indexes:
  - User: { idNumber: 1 } (unique)
  - Customer: { owner: 1, email: 1 } (unique), { owner: 1 }, { fullName: 1 }
- These indexes optimize the most common queries: login by idNumber, list customers by owner, lookup by owner+email.

Redis Usage
- Session storage: store `session:${token}` => userId with TTL to implement token expiration.
- Optional caching: list of customers per user can be cached with a short TTL; the cache should be invalidated on create/update.

Security
- Passwords stored as bcrypt hashes.
- Authentication via Bearer token stored in Redis. Tokens are long random UUIDs.
- Transport-level security: run server behind TLS in production.

Validation
- Israeli ID validation performed server-side on registration/login inputs using checksum algorithm.
- Customer email validated syntactically before insertion.

Tradeoffs
- Simplicity vs. consistency: per-owner unique email enforced by an index is simple and sufficient. Global uniqueness has different semantics for multi-tenant scenarios.

Open Items
- Add password reset flow.
- Add rate-limiting.
- Cors
