import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateRoleDto } from './dto/update-role.dto';

const PUBLIC_USER_SELECT = { id: true, name: true, role: true } as const;

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  findAll() {
    return this.prisma.user.findMany({
      select: PUBLIC_USER_SELECT,
      orderBy: { id: 'asc' },
    });
  }

  async create(dto: CreateUserDto) {
    const existing = await this.prisma.user.findUnique({
      where: { name: dto.name },
    });
    if (existing) {
      throw new ConflictException(`User "${dto.name}" already exists`);
    }
    return this.prisma.user.create({
      data: {
        name: dto.name,
        password: await bcrypt.hash(dto.password, 10),
        role: dto.role,
      },
      select: PUBLIC_USER_SELECT,
    });
  }

  async updateRole(id: number, dto: UpdateRoleDto, actingUserId: number) {
    if (id === actingUserId) {
      throw new BadRequestException('You cannot change your own role');
    }
    await this.ensureExists(id);
    return this.prisma.user.update({
      where: { id },
      data: { role: dto.role },
      select: PUBLIC_USER_SELECT,
    });
  }

  /**
   * Deleting a user cascades to their bookings (defined in the Prisma
   * schema with `onDelete: Cascade`): all bookings created by that user
   * are deleted with them.
   */
  async remove(id: number, actingUserId: number) {
    if (id === actingUserId) {
      throw new BadRequestException('You cannot delete your own account');
    }
    await this.ensureExists(id);
    const deleted = await this.prisma.user.delete({
      where: { id },
      select: PUBLIC_USER_SELECT,
    });
    return { deleted, note: 'All bookings of this user were also deleted.' };
  }

  private async ensureExists(id: number) {
    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user) throw new NotFoundException(`User ${id} not found`);
    return user;
  }
}
