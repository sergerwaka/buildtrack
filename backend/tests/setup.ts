import 'dotenv/config';

// Override DB for tests (use the dev buildtrack database).
process.env.DATABASE_URL = 'postgres://postgres:postgres@localhost:51214/buildtrack?sslmode=disable';
process.env.NODE_ENV = 'test';

import { prisma } from '../src/config/prisma';
import bcrypt from 'bcryptjs';

export async function resetDb() {
  // Truncate all tables in one statement (prisma dev drops concurrent connections).
  await prisma.$executeRawUnsafe(
    'TRUNCATE TABLE "AuditLog","Notification","Document","MaterialTransaction","Material","EquipmentAssignment","Equipment","Payment","PayrollItem","Payroll","TaskAssignment","Task","Attendance","SiteIssue","SiteAssignment","ConstructionSite","Project","RefreshToken","UserPermission","Worker","User","Permission","Role" CASCADE;',
  );

  // Seed roles
  const superAdminRole = await prisma.role.create({ data: { name: 'SUPER_ADMIN', description: 'Complete system access' } });
  const adminRole = await prisma.role.create({ data: { name: 'ADMIN', description: 'Manages projects, workers, payroll' } });
  const managerRole = await prisma.role.create({ data: { name: 'MANAGER', description: 'Daily site operations' } });

  const permissions = [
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
  for (const name of permissions) {
    await prisma.permission.create({ data: { name, description: name } });
  }

  // Super admin user
  const allPerms = await prisma.permission.findMany();
  const passwordHash = await bcrypt.hash('change-this-password', 12);
  const superAdmin = await prisma.user.create({
    data: {
      email: 'superadmin@buildtrack.local',
      passwordHash,
      firstName: 'Super',
      lastName: 'Admin',
      status: 'ACTIVE',
      roleId: superAdminRole.id,
      passwordChangedAt: new Date(),
    },
  });
  for (const perm of allPerms) {
    await prisma.userPermission.create({
      data: { userId: superAdmin.id, permissionId: perm.id, grantedById: superAdmin.id, isActive: true },
    });
  }

  return { superAdminRole, adminRole, managerRole, superAdmin };
}

export { prisma };
