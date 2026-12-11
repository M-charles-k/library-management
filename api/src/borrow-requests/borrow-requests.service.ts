
import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { BorrowStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto';
import { UpdateBorrowRequestStatusDto } from './dto/update-borrow-request-status.dto';
import { calculateFine } from './fine-calculator';

const FINE_RATE_PER_DAY = 50;
const DEFAULT_BORROWING_DAYS = 14;

@Injectable()
export class BorrowRequestsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: number, dto: CreateBorrowRequestDto) {
    const books = await this.prisma.book.findMany({
      where: {
        id: { in: dto.bookIds },
      },
      select: {
        id: true,
      },
    });

    if (books.length !== dto.bookIds.length) {
      throw new NotFoundException(
        'One or more selected books do not exist.',
      );
    }

    return this.prisma.borrowRequest.create({
      data: {
        userId,
        books: {
          create: dto.bookIds.map((bookId) => ({
            book: {
              connect: { id: bookId },
            },
          })),
        },
      },
      include: {
        books: {
          include: {
            book: true,
          },
        },
      },
    });
  }

  async findAll() {
    return this.prisma.borrowRequest.findMany({
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        books: {
          include: {
            book: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async findMyRequests(userId: number) {
    return this.prisma.borrowRequest.findMany({
      where: { userId },
      include: {
        books: {
          include: {
            book: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async updateStatus(
    id: number,
    dto: UpdateBorrowRequestStatusDto,
  ) {
    const request = await this.prisma.borrowRequest.findUnique({
      where: { id },
    });

    if (!request) {
      throw new NotFoundException(
        `Borrow request with ID ${id} not found.`,
      );
    }

    const allowedTransitions: Record<BorrowStatus, BorrowStatus[]> = {
      PENDING: [BorrowStatus.APPROVED, BorrowStatus.REJECTED],
      APPROVED: [BorrowStatus.RETURNED],
      REJECTED: [],
      RETURNED: [],
    };

    if (!allowedTransitions[request.status].includes(dto.status)) {
      throw new BadRequestException(
        `Cannot change borrow request from ${request.status} to ${dto.status}.`,
      );
    }

    const now = new Date();

    if (dto.status === BorrowStatus.APPROVED) {
      const dueDate = dto.dueDate
        ? new Date(dto.dueDate)
        : new Date(
            now.getTime() +
              DEFAULT_BORROWING_DAYS * 24 * 60 * 60 * 1000,
          );

      if (dueDate.getTime() <= now.getTime()) {
        throw new BadRequestException(
          'The due date must be in the future.',
        );
      }

      return this.prisma.borrowRequest.update({
        where: { id },
        data: {
          status: BorrowStatus.APPROVED,
          dueDate,
        },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
          books: {
            include: {
              book: true,
            },
          },
        },
      });
    }

    if (dto.status === BorrowStatus.REJECTED) {
      return this.prisma.borrowRequest.update({
        where: { id },
        data: {
          status: BorrowStatus.REJECTED,
        },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
          books: {
            include: {
              book: true,
            },
          },
        },
      });
    }

    if (!request.dueDate) {
      throw new BadRequestException(
        'This borrowing request has no due date.',
      );
    }

    const fineAmount = calculateFine(
      request.dueDate,
      now,
      FINE_RATE_PER_DAY,
    );

    return this.prisma.borrowRequest.update({
      where: { id },
      data: {
        status: BorrowStatus.RETURNED,
        returnDate: now,
        fineAmount,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        books: {
          include: {
            book: true,
          },
        },
      },
    });
  }
}
