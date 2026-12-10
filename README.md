# Library Management System

A library management system backend built with NestJS, Prisma ORM, and PostgreSQL.

## Technologies Used

- NestJS
- TypeScript
- Prisma ORM
- PostgreSQL
- Supabase
- Node.js

## Database Schema

The database contains three main models:

- **User:** Stores library users and their roles.
- **Genre:** Stores book categories.
- **Book:** Stores book information and references its genre.

The User model uses a Role enum with two roles: `PATRON` and `LIBRARIAN`.

## Schema Decisions

The Book model references the Genre model through a foreign key called `genreId` instead of embedding genre information directly inside each book.

This establishes a one-to-many relationship: one genre can contain many books, while each book belongs to one genre.

Keeping genres in a separate table avoids repeating genre information across book records. It also improves data consistency because genre details can be managed in one place. Foreign key constraints ensure that each book references an existing genre.

## Database Migration

The project uses Supabase PostgreSQL.

To apply migrations:

```bash
cd api
npx prisma migrate dev --name init
```

To check migration status:

```bash
npx prisma migrate status
```

## Seed Data

The database contains:

- 4 genres
- 16 books distributed across the genres

To seed the database:

```bash
cd api
npx prisma db seed
```

## Prisma Service

The NestJS `PrismaService` extends `PrismaClient` and implements `OnModuleInit` to establish a database connection when the application starts. It also disconnects from the database when the application shuts down.

## Environment Configuration

Create an `.env` file inside the `api` directory using `.env.example` as a guide.

Set your PostgreSQL connection string as `DATABASE_URL`.

Never commit real database credentials.

## Running the Application

```bash
cd api
npm install
npm run start:dev
```

## Prisma and Document Databases

Prisma works well with relational databases such as PostgreSQL because it supports structured schemas, relationships, foreign keys, and migrations.

Document databases store data in flexible documents rather than relational tables. They can be useful when data has varying structures, but relationships and consistency may require different approaches.

For this library system, PostgreSQL with Prisma is suitable because books, genres, and users have clear relationships and structured data.
