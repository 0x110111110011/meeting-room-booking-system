import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty, IsString, MinLength } from 'class-validator';
import { Roles } from '../../generated/prisma/enums';

export class CreateUserDto {
  @ApiProperty({ example: 'alice' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: 'secret123', minLength: 6 })
  @IsString()
  @MinLength(6)
  password: string;

  @ApiProperty({ enum: Roles, example: Roles.USER })
  @IsEnum(Roles)
  role: Roles;
}
