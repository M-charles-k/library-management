import { calculateFine } from './fine-calculator';

describe('calculateFine', () => {
  it('returns zero when a book is returned on the due date', () => {
    const dueDate = new Date('2026-01-10T10:00:00.000Z');
    const returnDate = new Date('2026-01-10T10:00:00.000Z');

    expect(calculateFine(dueDate, returnDate)).toBe(0);
  });

  it('calculates a fine of 30 for three overdue days at the default rate', () => {
    const dueDate = new Date('2026-01-10T10:00:00.000Z');
    const returnDate = new Date('2026-01-13T10:00:00.000Z');

    expect(calculateFine(dueDate, returnDate)).toBe(30);
  });

  it('returns zero when a book is returned before the due date', () => {
    const dueDate = new Date('2026-01-10T10:00:00.000Z');
    const returnDate = new Date('2026-01-09T10:00:00.000Z');

    expect(calculateFine(dueDate, returnDate)).toBe(0);
  });

  it('counts a partial overdue day as one full day', () => {
    const dueDate = new Date('2026-01-10T10:00:00.000Z');
    const returnDate = new Date('2026-01-10T11:00:00.000Z');

    expect(calculateFine(dueDate, returnDate)).toBe(10);
  });

  it('supports a custom daily fine rate', () => {
    const dueDate = new Date('2026-01-10T10:00:00.000Z');
    const returnDate = new Date('2026-01-12T10:00:00.000Z');

    expect(calculateFine(dueDate, returnDate, 50)).toBe(100);
  });
});
