import { ApiProperty } from '@nestjs/swagger';
import { IsISO8601 } from 'class-validator';

export class CreateBookingDto {
  @ApiProperty({
    example: '2026-07-22T09:00:00.000Z',
    description: 'ISO 8601 timestamp (stored/compared in UTC)',
  })
  @IsISO8601({}, { message: 'startTime must be a valid ISO 8601 date string' })
  startTime: string;

  @ApiProperty({
    example: '2026-07-22T10:00:00.000Z',
    description: 'ISO 8601 timestamp (stored/compared in UTC)',
  })
  @IsISO8601({}, { message: 'endTime must be a valid ISO 8601 date string' })
  endTime: string;
}
