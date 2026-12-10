
# Library Management API

A RESTful Library Management API built with NestJS, TypeScript, Prisma ORM and PostgreSQL. The API provides authentication, role-based authorization, book management, genre management, searching, filtering and pagination.

## Features

- User registration and login.
- Password hashing using bcrypt.
- JWT-based authentication.
- Role-based authorization (PATRON and LIBRARIAN).
- Complete Book CRUD operations.
- Complete Genre CRUD operations.
- Book search by title and author.
- Filter books by genre.
- Pagination for book listings.
- Request validation using class-validator.
- PostgreSQL database integration using Prisma ORM.
- CORS support.

## Technologies Used

- Node.js
- NestJS
- TypeScript
- PostgreSQL
- Supabase (PostgreSQL hosting)
- Prisma ORM
- JWT (JSON Web Tokens)
- Passport.js
- bcrypt
- class-validator
- Postman

## Project Structure

```text
api/
├── docs/
│   └── postman_collection.json
├── prisma/
│   ├── migrations/
│   ├── schema.prisma
│   └── seed.ts
├── src/
│   ├── auth/
│   │   ├── dto/
│   │   ├── auth.controller.ts
│   │   ├── auth.service.ts
│   │   ├── auth.module.ts
│   │   ├── jwt.strategy.ts
│   │   ├── jwt-auth.guard.ts
│   │   ├── roles.decorator.ts
│   │   └── roles.guard.ts
│   ├── books/
│   │   ├── dto/
│   │   ├── books.controller.ts
│   │   ├── books.service.ts
│   │   └── books.module.ts
│   ├── genres/
│   │   ├── dto/
│   │   ├── genres.controller.ts
│   │   ├── genres.service.ts
│   │   └── genres.module.ts
│   ├── prisma/
│   ├── app.module.ts
│   └── main.ts
├── .env.example
├── prisma.config.ts
└── package.json
```

## Requirements

Before running the project, make sure you have:

- Node.js installed.
- npm installed.
- A PostgreSQL database (local PostgreSQL or Supabase).
- Postman (optional, for API testing).

## Installation

Clone the repository:

```bash
git clone https://github.com/M-charles-k/library-management.git
```

Navigate to the API directory:

```bash
cd library-management/api
```

Install dependencies:

```bash
npm install
```

## Environment Configuration

Create your environment file:

```bash
cp .env.example .env
```

Configure the following variables in `.env`:

```env
DATABASE_URL="your_postgresql_connection_string"
JWT_SECRET="your_secure_random_secret"
```

Use your own PostgreSQL connection string and a securely generated JWT secret.

**Important:** Never commit your `.env` file or expose database credentials and JWT secrets publicly.

## Database Setup

Generate the Prisma Client:

```bash
npx prisma generate
```

Run database migrations:

```bash
npx prisma migrate dev
```

Seed the database, if the seed script is configured:

```bash
npx prisma db seed
```

The seed script provides sample genres and books for development and testing.

## Running the Application

Start the development server:

```bash
npm run start:dev
```

The API will be available at:

```text
http://localhost:3000
```

Build the application:

```bash
npm run build
```

Run the production build:

```bash
npm run start:prod
```

## Authentication and Authorization

The API uses JWT authentication and role-based access control.

### User Roles

| Role | Permissions |
|---|---|
| PATRON | Access public book and genre endpoints |
| LIBRARIAN | Create, update and delete books |

### Register a User

**POST** `/auth/register`

Request body:

```json
{
  "name": "Test User",
  "email": "test@example.com",
  "password": "TestPassword123!"
}
```

New users are assigned the PATRON role by default.

### Login

**POST** `/auth/login`

Request body:

```json
{
  "email": "test@example.com",
  "password": "TestPassword123!"
}
```

A successful login returns a JWT access token.

For protected endpoints, include the token in the request header:

```text
Authorization: Bearer YOUR_ACCESS_TOKEN
```

Only authorized LIBRARIAN users can create, update or delete books.

## API Endpoints

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/auth/register` | Register a user |
| POST | `/auth/login` | Authenticate a user |

### Genres

| Method | Endpoint | Description |
|---|---|---|
| POST | `/genres` | Create a genre |
| GET | `/genres` | Get all genres |
| GET | `/genres/:id` | Get a genre by ID |
| PATCH | `/genres/:id` | Update a genre |
| DELETE | `/genres/:id` | Delete a genre |

### Books

| Method | Endpoint | Description | Access |
|---|---|---|---|
| POST | `/books` | Create a book | LIBRARIAN |
| GET | `/books` | Get all books | Public |
| GET | `/books/:id` | Get a book by ID | Public |
| PATCH | `/books/:id` | Update a book | LIBRARIAN |
| DELETE | `/books/:id` | Delete a book | LIBRARIAN |

## Book Request Examples

### Create a Book

**POST** `/books`

```json
{
  "title": "Learning NestJS",
  "author": "Test Author",
  "isbn": "9781234567890",
  "totalCopies": 5,
  "genreId": 1
}
```

A valid librarian JWT is required.

### Update a Book

**PATCH** `/books/1`

```json
{
  "title": "Updated Book Title",
  "totalCopies": 10
}
```

A valid librarian JWT is required.

### Search Books

Search by title or author:

```text
GET /books?search=programming
```

### Filter Books by Genre

```text
GET /books?genreId=1
```

### Pagination

```text
GET /books?page=1&limit=5
```

### Combine Search, Filtering and Pagination

```text
GET /books?genreId=1&search=programming&page=1&limit=5
```

The response includes the matching books and pagination metadata:

```json
{
  "data": [],
  "meta": {
    "total": 0,
    "page": 1,
    "limit": 5,
    "totalPages": 0
  }
}
```

## Request Validation

The API uses `class-validator` and NestJS `ValidationPipe` to validate incoming request data.

Invalid request bodies are rejected with a `400 Bad Request` response.

Validation includes:

- Required fields.
- String and integer types.
- Maximum string lengths.
- Minimum values for numeric fields.
- Valid email addresses.
- Password length requirements.

## Testing with Postman

A Postman collection is included in:

```text
docs/postman_collection.json
```

To use it:

1. Open Postman.
2. Select Import.
3. Choose the `postman_collection.json` file.
4. Run the Login request to obtain a JWT.
5. The collection saves the returned token automatically.
6. Use the collection to test the available endpoints.

The collection uses `http://localhost:3000` as its default base URL.

## Running Tests

Run unit tests:

```bash
npm run test
```

Run end-to-end tests:

```bash
npm run test:e2e
```

Run test coverage:

```bash
npm run test:cov
```

## License

This project is developed for educational purposes as part of the PLP Academy Software Engineering learning journey.
