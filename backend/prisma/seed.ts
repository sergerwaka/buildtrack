import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { Pool } from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/generated/prisma/client';

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

const PERMISSIONS = [
  'users.create', 'users.read', 'users.update', 'users.delete',
  'roles.manage', 'permissions.manage',
  'projects.create', 'projects.read', 'projects.update', 'projects.delete',
  'sites.create', 'sites.read', 'sites.update', 'sites.delete',
  'workers.create', 'workers.read', 'workers.update', 'workers.delete',
  'attendance.create', 'attendance.read', 'attendance.update',
  'tasks.create', 'tasks.read', 'tasks.update', 'tasks.delete',
  'payroll.manage', 'payments.record',
  'equipment.manage', 'materials.manage',
  'reports.view', 'audit.read',
];

async function main() {
  console.log('Seeding database...');

  // Roles
  const superAdminRole = await prisma.role.upsert({
    where: { name: 'SUPER_ADMIN' },
    update: {},
    create: { name: 'SUPER_ADMIN', description: 'Complete system access' },
  });
  const adminRole = await prisma.role.upsert({
    where: { name: 'ADMIN' },
    update: {},
    create: { name: 'ADMIN', description: 'Manages projects, workers, payroll' },
  });
  const managerRole = await prisma.role.upsert({
    where: { name: 'MANAGER' },
    update: {},
    create: { name: 'MANAGER', description: 'Daily site operations' },
  });

  // Permissions
  for (const name of PERMISSIONS) {
    await prisma.permission.upsert({
      where: { name },
      update: {},
      create: { name, description: name },
    });
  }

  // Grant all permissions to SUPER_ADMIN users via UserPermission is done per-user;
  // here we just ensure the permission rows exist.

  // Super admin user
  const email = process.env.SEED_SUPER_ADMIN_EMAIL || 'superadmin@buildtrack.local';
  const password = process.env.SEED_SUPER_ADMIN_PASSWORD || 'change-this-password';
  const saltRounds = Number(process.env.BCRYPT_SALT_ROUNDS) || 12;
  const passwordHash = await bcrypt.hash(password, saltRounds);

  const superAdmin = await prisma.user.upsert({
    where: { email },
    update: { passwordHash, status: 'ACTIVE' },
    create: {
      email,
      passwordHash,
      firstName: 'Super',
      lastName: 'Admin',
      status: 'ACTIVE',
      roleId: superAdminRole.id,
    },
  });

  // Grant all permissions to the super admin user
  const allPermissions = await prisma.permission.findMany();
  for (const perm of allPermissions) {
    await prisma.userPermission.upsert({
      where: { userId_permissionId: { userId: superAdmin.id, permissionId: perm.id } },
      update: { isActive: true, revokedAt: null },
      create: {
        userId: superAdmin.id,
        permissionId: perm.id,
        grantedById: superAdmin.id,
        isActive: true,
      },
    });
  }

  console.log('Seed complete.');
  console.log(`Super admin: ${email}`);
  console.log(`Roles: ${[superAdminRole, adminRole, managerRole].map((r) => r.name).join(', ')}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
