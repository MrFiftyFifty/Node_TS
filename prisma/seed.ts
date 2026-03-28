import "dotenv/config";
import { prisma } from "../src/lib/prisma.js";
import { hashPassword } from "../src/lib/password.js";

const adminEmail = "admin@example.com";

async function main() {
  const existing = await prisma.user.findUnique({ where: { email: adminEmail } });
  if (existing) {
    return;
  }
  const passwordHash = await hashPassword("AdminPass123!");
  await prisma.user.create({
    data: {
      fullName: "System Admin",
      birthDate: new Date("1990-01-01"),
      email: adminEmail,
      passwordHash,
      role: "ADMIN",
      isActive: true,
    },
  });
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
