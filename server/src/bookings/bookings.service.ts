import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBookingDto } from './dto/create-booking.dto';
import type { AuthUser } from '../auth/jwt.strategy';

const BOOKING_INCLUDE = {
  user: { select: { id: true, name: true, role: true } },
} as const;

@Injectable()
export class BookingsService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Overlap logic: bookings are half-open intervals [startTime, endTime).
   * Two bookings conflict when existing.start < new.end AND existing.end > new.start.
   * This rejects identical ranges, partial overlaps and containment, while
   * allowing back-to-back bookings (one ends exactly when the next starts).
   */
  async create(dto: CreateBookingDto, user: AuthUser) {
    const startTime = new Date(dto.startTime);
    const endTime = new Date(dto.endTime);

    if (startTime.getTime() >= endTime.getTime()) {
      throw new BadRequestException('startTime must be before endTime');
    }

    // Transaction so a concurrent request can't slip a conflicting booking
    // in between the overlap check and the insert.
    return this.prisma.$transaction(async (tx) => {
      const conflict = await tx.booking.findFirst({
        where: {
          startTime: { lt: endTime },
          endTime: { gt: startTime },
        },
        include: BOOKING_INCLUDE,
      });
      if (conflict) {
        throw new ConflictException(
          `Time slot overlaps an existing booking (#${conflict.id} by ${conflict.user.name}, ` +
            `${conflict.startTime.toISOString()} – ${conflict.endTime.toISOString()})`,
        );
      }
      return tx.booking.create({
        data: { userId: user.id, startTime, endTime },
        include: BOOKING_INCLUDE,
      });
    });
  }

  findAll() {
    return this.prisma.booking.findMany({
      include: BOOKING_INCLUDE,
      orderBy: { startTime: 'asc' },
    });
  }

  async remove(id: number, user: AuthUser) {
    const booking = await this.prisma.booking.findUnique({ where: { id } });
    if (!booking) throw new NotFoundException(`Booking ${id} not found`);

    const canDeleteAny = user.role === 'ADMIN' || user.role === 'OWNER';
    if (!canDeleteAny && booking.userId !== user.id) {
      throw new ForbiddenException('You can only delete your own bookings');
    }

    await this.prisma.booking.delete({ where: { id } });
    return { deleted: true, id };
  }

  async groupedByUser() {
    const users = await this.prisma.user.findMany({
      select: {
        id: true,
        name: true,
        role: true,
        bookings: { orderBy: { startTime: 'asc' } },
      },
      orderBy: { id: 'asc' },
    });
    return users.map((u) => ({
      user: { id: u.id, name: u.name, role: u.role },
      bookings: u.bookings,
    }));
  }

  async summary() {
    const [totalBookings, perUser] = await Promise.all([
      this.prisma.booking.count(),
      this.prisma.user.findMany({
        select: {
          id: true,
          name: true,
          role: true,
          _count: { select: { bookings: true } },
          bookings: {
            select: { startTime: true, endTime: true },
          },
        },
        orderBy: { id: 'asc' },
      }),
    ]);

    return {
      totalBookings,
      perUser: perUser.map((u) => ({
        userId: u.id,
        name: u.name,
        role: u.role,
        totalBookings: u._count.bookings,
        totalMinutesBooked: u.bookings.reduce(
          (sum, b) =>
            sum + (b.endTime.getTime() - b.startTime.getTime()) / 60_000,
          0,
        ),
      })),
    };
  }
}
