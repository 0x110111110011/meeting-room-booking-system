import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { BookingsService } from './bookings.service';
import { CreateBookingDto } from './dto/create-booking.dto';
import { JwtAuthGuard } from '../common/guards/auth/auth.guard';
import { RolesGuard } from '../common/guards/roles/roles.guard';
import { Roles } from '../common/decorators/roles/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import type { AuthUser } from '../auth/jwt.strategy';

@Controller('bookings')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class BookingsController {
  constructor(private readonly bookingsService: BookingsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a booking (any role, incl. admin)' })
  create(@Body() dto: CreateBookingDto, @CurrentUser() user: AuthUser) {
    return this.bookingsService.create(dto, user);
  }

  @Get()
  @ApiOperation({ summary: 'List all bookings (any role)' })
  findAll() {
    return this.bookingsService.findAll();
  }

  @Get('grouped')
  @Roles('OWNER', 'ADMIN')
  @ApiOperation({ summary: 'Bookings grouped by user (owner/admin)' })
  groupedByUser() {
    return this.bookingsService.groupedByUser();
  }

  @Get('summary')
  @Roles('OWNER', 'ADMIN')
  @ApiOperation({ summary: 'Usage summary per user (owner/admin)' })
  summary() {
    return this.bookingsService.summary();
  }

  @Delete(':id')
  @ApiOperation({
    summary: 'Delete a booking (own for USER, any for OWNER/ADMIN)',
  })
  remove(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: AuthUser) {
    return this.bookingsService.remove(id, user);
  }
}
