import 'dotenv/config';
import * as bcrypt from 'bcrypt';
import { PrismaClient } from '../src/generated/prisma/client';
import { Roles } from '../src/generated/prisma/enums';
import { createAdapter } from '../src/prisma/prisma.service';

const prisma = new PrismaClient({ adapter: createAdapter() });

const SEED_USERS: { name: string; password: string; role: Roles }[] = [
  { name: 'admin', password: 'admin123', role: Roles.ADMIN },
  { name: 'owner', password: 'owner123', role: Roles.OWNER },
  { name: 'alice', password: 'alice123', role: Roles.USER },
  { name: 'bob', password: 'bob12345', role: Roles.USER },
];

async function main() {
  for (const u of SEED_USERS) {
    await prisma.user.upsert({
      where: { name: u.name },
      update: { role: u.role },
      create: {
        name: u.name,
        password: await bcrypt.hash(u.password, 10),
        role: u.role,
      },
    });
    console.log(`Seeded user: ${u.name} (${u.role})`);
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
