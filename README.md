# Case Notes Service (SQLite)

A Node.js/TypeScript REST API for managing case notes, tenants, users, and participants, using Prisma ORM with SQLite.

## Features
- Multi-tenant support
- Role-based access (admin, case_worker, viewer)
- JWT authentication (simulated for development)
- CRUD for notes, participants, and users
- Pagination support

---

## Prerequisites
- Node.js (v16+ recommended)
- npm

---

## Getting Started

### 1. Install Dependencies
```bash
npm install
```

### 2. Set Up the Database
- The project uses SQLite (file: `prisma/dev.db`).
- To initialize and seed the database:

```bash
npx prisma migrate deploy
npx prisma db seed
```

Or, to run the seed script directly:
```bash
node prisma/seed.js
```

### 3. Start the Application
```bash
npm run dev
```
- The server will start (default: `http://localhost:3000`).

---

## Authentication & JWT Tokens

This project simulates JWT authentication for development. Use the following hardcoded tokens for different roles:

### Example JWT Tokens

- **Admin**
  - `Authorization: Bearer admin-1`
- **Case Worker**
  - `Authorization: Bearer cw-1`
- **Viewer**
  - `Authorization: Bearer viewer-1`

> Replace the token in the `Authorization` header with the value above for the desired role.

---

## API Endpoints

### Notes
- `GET    /api/notes` — List all notes (paginated)
- `POST   /api/notes` — Create a new note
- `GET    /api/notes/:id` — Get a note by ID
- `PUT    /api/notes/:id` — Update a note
- `DELETE /api/notes/:id` — Delete a note

### Participants
- `GET    /api/participants` — List all participants
- `POST   /api/participants` — Create a new participant
- `GET    /api/participants/:id` — Get a participant by ID
- `PUT    /api/participants/:id` — Update a participant
- `DELETE /api/participants/:id` — Delete a participant

### Users
- `GET    /api/users` — List all users
- `GET    /api/users/:id` — Get a user by ID

### Tenants
- `GET    /api/tenants` — List all tenants
- `GET    /api/tenants/:id` — Get a tenant by ID

> **Note:** Only the Notes API is currently implemented. The Participants, Users, and Tenants APIs are listed for future development and are not yet available in this codebase.

---

## Jest Configuration for TypeScript

This project uses TypeScript for both source and test files. To run tests successfully, ensure Jest is configured to use `ts-jest` for TypeScript support.

Add the following to your `package.json`:

```json
"jest": {
  "preset": "ts-jest",
  "testEnvironment": "node"
}
```

Or create a `jest.config.js` file with:

```js
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
};
```

To run tests, use:
```bash
npm test
```

Or directly with:
```bash
npx jest
```

> Do not run `.ts` test files directly with `node`. Always use Jest with TypeScript support.

---

## Pagination
- Use `?page=<number>&limit=<number>` query parameters on list endpoints (e.g., `/api/notes?page=1&limit=10`).

---

## Example cURL Requests

**List Notes (as Admin):**
```bash
curl -H "Authorization: Bearer admin-1" http://localhost:3000/api/notes
```

**Create Note (as Case Worker):**
```bash
curl -X POST -H "Authorization: Bearer cw-1" -H "Content-Type: application/json" \
  -d '{"summary":"Test Note","detail":"Details here","participantId":1}' \
  http://localhost:3000/api/notes
```

---

## Development
- Edit the Prisma schema in `prisma/schema.prisma` as needed.
- To apply schema changes:
  ```bash
  npx prisma migrate dev
  npx prisma db seed
  ```
- Restart the server after changes.

---

## Project Structure
- `src/` — Application source code
- `prisma/` — Prisma schema, seed, and database
- `tests/` — Test files

---

## License
MIT

# Why SQLite and Prisma?

**SQLite** was chosen for this project because it is lightweight, serverless, and easy to set up, making it ideal for development, prototyping, and small-scale applications. It requires no separate database server, so you can get started quickly without additional infrastructure.

**Prisma** provides a modern, type-safe ORM for Node.js and TypeScript, enabling rapid development, easy migrations, and a great developer experience. It abstracts away SQL queries and integrates seamlessly with SQLite.

**Compared to DynamoDB or PostgreSQL:**
- **DynamoDB** is a fully managed NoSQL database suitable for large-scale, distributed, cloud-native applications. However, it requires AWS setup, is not as portable for local development, and has a different data modeling approach.
- **PostgreSQL** is a powerful, production-grade relational database. While excellent for large or complex applications, it requires more setup and maintenance than SQLite for local or small projects.

For this project, SQLite and Prisma offer the fastest path to development and testing, with minimal configuration and strong TypeScript support. The codebase can be easily adapted to PostgreSQL or other databases in the future if needed.

---

## Example Prompts Used to Generate This Solution

- "Prepare complete readme.md file with all the instructions to run the application including JWT token generation for various roles and API end points."
- "Add why SQLite and Prisma is chosen over DynamoDB or PostgreSQL."
- "Add steps to upgrade from sqllite to postgresql"


---

## Upgrading from SQLite to PostgreSQL

To migrate your project from SQLite to PostgreSQL using Prisma, follow these steps:

1. **Install PostgreSQL**
   - Make sure you have a running PostgreSQL instance. You can use a local installation or a managed service.

2. **Update Prisma Schema**
   - Open `prisma/schema.prisma`.
   - Change the `provider` in the `datasource` block from `sqlite` to `postgresql`:
     ```prisma
     datasource db {
       provider = "postgresql"
       url      = env("DATABASE_URL")
     }
     ```

3. **Set the PostgreSQL Connection String**
   - In your `.env` file, update or add the `DATABASE_URL` variable:
     ```env
     DATABASE_URL="postgresql://USER:PASSWORD@HOST:PORT/DATABASE"
     ```
   - Replace `USER`, `PASSWORD`, `HOST`, `PORT`, and `DATABASE` with your PostgreSQL credentials.

4. **Install PostgreSQL Client**
   - If not already installed, add the PostgreSQL client for Prisma:
     ```bash
     npm install @prisma/client prisma
     npm install pg
     ```

5. **Migrate the Database**
   - Push your schema to the new PostgreSQL database:
     ```bash
     npx prisma migrate reset
     # or
     npx prisma migrate dev
     ```
   - This will create the tables in PostgreSQL. You may need to re-run your seed script:
     ```bash
     npx prisma db seed
     ```

6. **Update Application Config (if needed)**
   - Ensure your app uses the new `DATABASE_URL` and restart the server.

7. **Test the Application**
   - Run your tests and verify the app works as expected with PostgreSQL.

> For more details, see the [Prisma docs on switching databases](https://www.prisma.io/docs/guides/database/switching-databases).
