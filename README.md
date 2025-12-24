# Customer Management Backend

Simple Express backend to manage customers per user using MongoDB and Redis.

Quick start

1. Copy `.env.example` to `.env` and update values.
2. Install dependencies:

```bash
npm install
```

3. Start the server:

```bash
npm run dev
```

APIs
- `POST /api/users/register` - register user (idNumber, fullName, email, password, confirmPassword)
- `POST /api/users/login` - login (idNumber, password) -> returns token
- `GET /api/customers` - list customers (requires Bearer token)
- `POST /api/customers` - add customer (fullName, email, phone, birthdate)
- `GET /api/customers/{id}` - get customer details by id

Swagger
- See `swagger.yaml` for OpenAPI spec.

Seeding the database
- Run the seed script to clear users/customers and create one seed user:

```bash
npm run seed
```

You can customize the seeded user using env vars before running:

```
SEED_ID=123456782 SEED_NAME="Seed User" SEED_EMAIL=seed@example.com SEED_PASSWORD=password123 npm run seed
```

