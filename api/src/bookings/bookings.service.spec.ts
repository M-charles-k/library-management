import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { BookingsService } from './bookings.service';

describe('BookingsService', () => {
  let service: BookingsService;

  const prismaMock = {
    space: {
      findUnique: jest.fn(),
    },
    booking: {
      findFirst: jest.fn(),
      create: jest.fn(),
      findMany: jest.fn(),
    },
  };

  const dto = {
    spaceId: 1,
    startTime: '2027-01-10T09:00:00.000Z',
    endTime: '2027-01-10T10:00:00.000Z',
  };

  beforeEach(() => {
    jest.clearAllMocks();
    service = new BookingsService(
      prismaMock as unknown as PrismaService,
    );
  });

  it('rejects a booking when the end time is before the start time', async () => {
    await expect(
      service.create(1, {
        ...dto,
        endTime: '2027-01-10T08:00:00.000Z',
      }),
    ).rejects.toBeInstanceOf(BadRequestException);

    expect(prismaMock.space.findUnique).not.toHaveBeenCalled();
  });

  it('rejects a booking when the selected space does not exist', async () => {
    prismaMock.space.findUnique.mockResolvedValue(null);

    await expect(service.create(1, dto)).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it('rejects a booking when the space is inactive', async () => {
    prismaMock.space.findUnique.mockResolvedValue({
      id: 1,
      isActive: false,
    });

    await expect(service.create(1, dto)).rejects.toBeInstanceOf(
      BadRequestException,
    );

    expect(prismaMock.booking.findFirst).not.toHaveBeenCalled();
  });

  it('rejects overlapping bookings', async () => {
    prismaMock.space.findUnique.mockResolvedValue({
      id: 1,
      isActive: true,
    });

    prismaMock.booking.findFirst.mockResolvedValue({
      id: 10,
      spaceId: 1,
    });

    await expect(service.create(1, dto)).rejects.toBeInstanceOf(
      ConflictException,
    );

    expect(prismaMock.booking.create).not.toHaveBeenCalled();
  });

  it('creates a booking when the space is available', async () => {
    const expectedBooking = { id: 5, ...dto };

    prismaMock.space.findUnique.mockResolvedValue({
      id: 1,
      isActive: true,
    });
    prismaMock.booking.findFirst.mockResolvedValue(null);
    prismaMock.booking.create.mockResolvedValue(expectedBooking);

    const result = await service.create(1, dto);

    expect(result).toEqual(expectedBooking);
    expect(prismaMock.booking.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          userId: 1,
          spaceId: 1,
          startTime: new Date(dto.startTime),
          endTime: new Date(dto.endTime),
        }),
      }),
    );
  });
});
