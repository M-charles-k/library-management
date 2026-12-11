import { BadRequestException, NotFoundException } from '@nestjs/common';
import { BorrowStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { BorrowRequestsService } from './borrow-requests.service';

describe('BorrowRequestsService', () => {
  let service: BorrowRequestsService;

  const prismaMock = {
    book: {
      findMany: jest.fn(),
    },
    borrowRequest: {
      create: jest.fn(),
      findUnique: jest.fn(),
      update: jest.fn(),
      findMany: jest.fn(),
    },
  };

  beforeEach(() => {
    jest.clearAllMocks();
    service = new BorrowRequestsService(
      prismaMock as unknown as PrismaService,
    );
  });

  it('rejects a borrow request if a selected book does not exist', async () => {
    prismaMock.book.findMany.mockResolvedValue([{ id: 1 }]);

    await expect(
      service.create(1, { bookIds: [1, 2] }),
    ).rejects.toBeInstanceOf(NotFoundException);

    expect(prismaMock.borrowRequest.create).not.toHaveBeenCalled();
  });

  it('approves a pending request and assigns a future due date', async () => {
    prismaMock.borrowRequest.findUnique.mockResolvedValue({
      id: 1,
      status: BorrowStatus.PENDING,
      dueDate: null,
    });

    prismaMock.borrowRequest.update.mockResolvedValue({
      id: 1,
      status: BorrowStatus.APPROVED,
    });

    await service.updateStatus(1, {
      status: BorrowStatus.APPROVED,
    });

    const updateCall =
      prismaMock.borrowRequest.update.mock.calls[0][0];

    expect(updateCall.data.status).toBe(BorrowStatus.APPROVED);
    expect(updateCall.data.dueDate).toBeInstanceOf(Date);
    expect(updateCall.data.dueDate.getTime()).toBeGreaterThan(Date.now());
  });

  it('rejects an invalid status transition from pending to returned', async () => {
    prismaMock.borrowRequest.findUnique.mockResolvedValue({
      id: 1,
      status: BorrowStatus.PENDING,
      dueDate: null,
    });

    await expect(
      service.updateStatus(1, {
        status: BorrowStatus.RETURNED,
      }),
    ).rejects.toBeInstanceOf(BadRequestException);

    expect(prismaMock.borrowRequest.update).not.toHaveBeenCalled();
  });

  it('rejects returning an approved request without a due date', async () => {
    prismaMock.borrowRequest.findUnique.mockResolvedValue({
      id: 1,
      status: BorrowStatus.APPROVED,
      dueDate: null,
    });

    await expect(
      service.updateStatus(1, {
        status: BorrowStatus.RETURNED,
      }),
    ).rejects.toBeInstanceOf(BadRequestException);

    expect(prismaMock.borrowRequest.update).not.toHaveBeenCalled();
  });

  it('returns not found when updating a nonexistent borrow request', async () => {
    prismaMock.borrowRequest.findUnique.mockResolvedValue(null);

    await expect(
      service.updateStatus(999, {
        status: BorrowStatus.APPROVED,
      }),
    ).rejects.toBeInstanceOf(NotFoundException);

    expect(prismaMock.borrowRequest.update).not.toHaveBeenCalled();
  });
});
