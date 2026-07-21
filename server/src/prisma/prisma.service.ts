import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../generated/prisma/client';

// DIRECT_DATABASE_URL is the direct TCP postgres:// URL (required when
// DATABASE_URL uses the prisma+postgres:// protocol, which is CLI-only).
export function createAdapter() {
  const url = process.env.DIRECT_DATABASE_URL ?? process.env.DATABASE_URL;
  if (!url) {
    throw new Error(
      'Set DIRECT_DATABASE_URL (or DATABASE_URL) to a postgres:// connection string',
    );
  }
  return new PrismaPg({ connectionString: url });
}

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  constructor() {
    super({ adapter: createAdapter() });
  }

  async onModuleInit() {
    await this.$connect();
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}
