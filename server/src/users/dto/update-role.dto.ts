import { ApiProperty } from '@nestjs/swagger';
import { IsEnum } from 'class-validator';
import { Roles } from '../../generated/prisma/enums';

export class UpdateRoleDto {
  @ApiProperty({ enum: Roles, example: Roles.OWNER })
  @IsEnum(Roles)
  role: Roles;
}
