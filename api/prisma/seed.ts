
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const genres = [
  {
    name: 'Technology',
    description: 'Books about computers, programming, and technology.',
  },
  {
    name: 'Fiction',
    description: 'Imaginary stories and creative literature.',
  },
  {
    name: 'Science',
    description: 'Books about scientific discoveries and knowledge.',
  },
  {
    name: 'History',
    description: 'Books about historical events and people.',
  },
];

const books = [
  {
    title: 'Clean Code',
    author: 'Robert C. Martin',
    isbn: '9780132350884',
    publicationYear: 2008,
    genreName: 'Technology',
  },
  {
    title: 'The Pragmatic Programmer',
    author: 'Andrew Hunt and David Thomas',
    isbn: '9780135957059',
    publicationYear: 2019,
    genreName: 'Technology',
  },
  {
    title: 'Introduction to Algorithms',
    author: 'Thomas H. Cormen',
    isbn: '9780262046305',
    publicationYear: 2022,
    genreName: 'Technology',
  },
  {
    title: 'Code',
    author: 'Charles Petzold',
    isbn: '9780735611313',
    publicationYear: 2000,
    genreName: 'Technology',
  },
  {
    title: 'Things Fall Apart',
    author: 'Chinua Achebe',
    isbn: '9780385474542',
    publicationYear: 1958,
    genreName: 'Fiction',
  },
  {
    title: 'The Great Gatsby',
    author: 'F. Scott Fitzgerald',
    isbn: '9780743273565',
    publicationYear: 1925,
    genreName: 'Fiction',
  },
  {
    title: '1984',
    author: 'George Orwell',
    isbn: '9780451524935',
    publicationYear: 1949,
    genreName: 'Fiction',
  },
  {
    title: 'Animal Farm',
    author: 'George Orwell',
    isbn: '9780451526342',
    publicationYear: 1945,
    genreName: 'Fiction',
  },
  {
    title: 'A Brief History of Time',
    author: 'Stephen Hawking',
    isbn: '9780553380163',
    publicationYear: 1988,
    genreName: 'Science',
  },
  {
    title: 'The Selfish Gene',
    author: 'Richard Dawkins',
    isbn: '9780198788607',
    publicationYear: 1976,
    genreName: 'Science',
  },
  {
    title: 'Cosmos',
    author: 'Carl Sagan',
    isbn: '9780345539434',
    publicationYear: 1980,
    genreName: 'Science',
  },
  {
    title: 'The Origin of Species',
    author: 'Charles Darwin',
    isbn: '9781509827695',
    publicationYear: 1859,
    genreName: 'Science',
  },
  {
    title: 'The History of the Ancient World',
    author: 'Susan Wise Bauer',
    isbn: '9780393059748',
    publicationYear: 2007,
    genreName: 'History',
  },
  {
    title: 'Guns, Germs, and Steel',
    author: 'Jared Diamond',
    isbn: '9780393354324',
    publicationYear: 1997,
    genreName: 'History',
  },
  {
    title: 'The Diary of a Young Girl',
    author: 'Anne Frank',
    isbn: '9780553296983',
    publicationYear: 1947,
    genreName: 'History',
  },
  {
    title: 'Long Walk to Freedom',
    author: 'Nelson Mandela',
    isbn: '9780316548182',
    publicationYear: 1994,
    genreName: 'History',
  },
];

async function main() {
  const genreRecords = new Map<string, number>();

  for (const genre of genres) {
    const record = await prisma.genre.upsert({
      where: { name: genre.name },
      update: { description: genre.description },
      create: genre,
    });

    genreRecords.set(genre.name, record.id);
  }

  for (const book of books) {
    const genreId = genreRecords.get(book.genreName);

    if (genreId === undefined) {
      throw new Error(`Genre not found: ${book.genreName}`);
    }

    await prisma.book.upsert({
      where: { isbn: book.isbn },
      update: {
        title: book.title,
        author: book.author,
        publicationYear: book.publicationYear,
        genreId,
      },
      create: {
        title: book.title,
        author: book.author,
        isbn: book.isbn,
        publicationYear: book.publicationYear,
        genreId,
      },
    });
  }

  console.log(`Seeded ${genres.length} genres and ${books.length} books.`);
}

main()
  .catch((error) => {
    console.error('Seeding failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
