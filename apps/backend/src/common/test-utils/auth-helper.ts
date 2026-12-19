import jwt from 'jsonwebtoken';
import { prismaTest } from './test-db';

const JWT_SECRET = process.env.JWT_SECRET || 'test-jwt-secret-key-0123456789abcdef0123456789abcdef';

async function issueTokenForRole(roleName: string, email: string, fullName: string, phone: string): Promise<string> {
  let role = await prismaTest.role.findUnique({ where: { roleName } });
  if (!role) {
    role = await prismaTest.role.create({
      data: { roleName, description: `${roleName} test role` },
    });
  }

  let user = await prismaTest.user.findUnique({ where: { email } });
  if (!user) {
    user = await prismaTest.user.create({
      data: {
        email,
        fullName,
        phone,
        passwordHash: '$2a$10$testHashPlaceholderForIntegrationTests000000000000000',
        userRoles: { create: { roleId: role.id } },
      },
    });
  }

  return jwt.sign(
    {
      userId: user.id,
      email: user.email,
      roles: [{ id: role.id, name: role.roleName, permissions: [] }],
    },
    JWT_SECRET,
    { expiresIn: '1h' }
  );
}

export async function testAdminToken(): Promise<string> {
  return issueTokenForRole('ADMIN', 'test-admin@sbts.com', 'Test Admin', '+251900000001');
}

export async function testDriverToken(): Promise<string> {
  return issueTokenForRole('DRIVER', 'test-driver@sbts.com', 'Test Driver', '+251900000002');
}

export async function testPassengerToken(): Promise<string> {
  return issueTokenForRole('PASSENGER', 'test-passenger@sbts.com', 'Test Passenger', '+251900000003');
}

