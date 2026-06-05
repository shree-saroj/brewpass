/**
 * Production script: seed or refresh the Super Admin role and user.
 *
 * Usage:
 *   DATABASE_URL="postgresql://user:pass@host:5432/dbname" npm run db:seed:super-admin
 *
 * The script is idempotent. It upserts the role and user, and it normalizes
 * any legacy permission aliases to the current view/manage naming.
 */

import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const SUPER_ADMIN_USERNAME = "admin";
const SUPER_ADMIN_PASSWORD = "admin12345";
const SUPER_ADMIN_ROLE_NAME = "Super Admin";

const ADMIN_PERMISSIONS = [
  "shops.view",
  "shops.manage",
  "customers.view",
  "customers.manage",
  "users.view",
  "users.manage",
  "roles.view",
  "roles.manage",
  "menu.view",
  "menu.manage",
  "programs.view",
  "programs.manage",
  "offers.view",
  "offers.manage",
  "waitlist.view",
  "waitlist.manage",
  "emojis.view",
  "emojis.manage",
  "stats.view",
  "system.settings",
  "system.reports",
] as const;

const PERMISSION_ALIASES: Record<string, string> = {
  "shops.read": "shops.view",
  "customers.read": "customers.view",
  "users.read": "users.view",
  "roles.read": "roles.view",
  "waitlist.read": "waitlist.view",
  "emojis.read": "emojis.view",
  "stats.read": "stats.view",
};

function normalizePermissions(permissions: string[]) {
  return [
    ...new Set(
      permissions.map(
        (permission) => PERMISSION_ALIASES[permission] || permission,
      ),
    ),
  ];
}

async function main() {
  console.log(
    `Seeding super admin role and user for ${SUPER_ADMIN_USERNAME}...`,
  );

  const hashedPassword = await bcrypt.hash(SUPER_ADMIN_PASSWORD, 10);
  const permissions = normalizePermissions([...ADMIN_PERMISSIONS]);

  const role = await prisma.role.upsert({
    where: { name: SUPER_ADMIN_ROLE_NAME },
    update: { permissions },
    create: {
      name: SUPER_ADMIN_ROLE_NAME,
      permissions,
    },
  });

  const user = await prisma.user.upsert({
    where: { username: SUPER_ADMIN_USERNAME },
    update: {
      password: hashedPassword,
      roleId: role.id,
      status: "ACTIVE",
    },
    create: {
      username: SUPER_ADMIN_USERNAME,
      password: hashedPassword,
      roleId: role.id,
      status: "ACTIVE",
    },
    select: {
      id: true,
      username: true,
      status: true,
      role: { select: { name: true } },
    },
  });

  console.log("✅ Super Admin seeded successfully");
  console.log(`Role: ${role.name}`);
  console.log(`User: ${user.username}`);
  console.log(`Status: ${user.status}`);
}

main()
  .catch((error) => {
    console.error("❌ Failed to seed super admin:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
