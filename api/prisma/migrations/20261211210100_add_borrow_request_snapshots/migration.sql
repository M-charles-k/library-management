-- Add requestDate while preserving the original request timestamps.
ALTER TABLE "BorrowRequest"
ADD COLUMN "requestDate" TIMESTAMP(3);

UPDATE "BorrowRequest"
SET "requestDate" = "requestedAt";

ALTER TABLE "BorrowRequest"
ALTER COLUMN "requestDate" SET DEFAULT CURRENT_TIMESTAMP,
ALTER COLUMN "requestDate" SET NOT NULL;

-- Add book snapshots without losing existing borrowing records.
ALTER TABLE "BorrowRequestBook"
ADD COLUMN "bookTitle" TEXT,
ADD COLUMN "bookAuthor" TEXT;

UPDATE "BorrowRequestBook" AS brb
SET
    "bookTitle" = b."title",
    "bookAuthor" = b."author"
FROM "Book" AS b
WHERE brb."bookId" = b."id";

ALTER TABLE "BorrowRequestBook"
ALTER COLUMN "bookTitle" SET NOT NULL,
ALTER COLUMN "bookAuthor" SET NOT NULL;

-- Make REQUESTED the default for new borrowing requests.
ALTER TABLE "BorrowRequest"
ALTER COLUMN "status" SET DEFAULT 'REQUESTED';
