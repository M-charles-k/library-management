
import { calculateFine } from './fine-calculator';

describe('calculateFine', () => {
  const dueDate = new Date('2026-12-10T10:00:00.000Z');
  const dailyRate = 50;

  it('returns zero when a book is returned on time', () => {
    const returnDate = new Date('2026-12-10T10:00:00.000Z');

    expect(calculateFine(dueDate, returnDate, dailyRate)).toBe(0);
  });

  it('returns zero when a book is returned before the due date', () => {
    const returnDate = new Date('2026-12-09T10:00:00.000Z');

    expect(calculateFine(dueDate, returnDate, dailyRate)).toBe(0);
  });

  it('calculates the fine for overdue days', () => {
    const returnDate = new Date('2026-12-12T10:00:00.000Z');

    expect(calculateFine(dueDate, returnDate, dailyRate)).toBe(100);
  });

  it('counts a partial overdue day as one full day', () => {
    const returnDate = new Date('2026-12-10T11:00:00.000Z');

    expect(calculateFine(dueDate, returnDate, dailyRate)).toBe(50);
  });
});
