import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as { prismaTest?: PrismaClient };

export const prismaTest =
  globalForPrisma.prismaTest ??
  new PrismaClient({
    datasources: {
      db: {
        url: process.env.TEST_DATABASE_URL || process.env.DATABASE_URL,
      },
    },
  });

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prismaTest = prismaTest;
}

/**
 * Truncates operational and RBAC tables in dependency order for isolated test runs.
 */
export async function resetDatabase(): Promise<void> {
  await prismaTest.$transaction([
    prismaTest.auditLog.deleteMany(),
    prismaTest.loginHistory.deleteMany(),
    prismaTest.reportDownload.deleteMany(),
    prismaTest.report.deleteMany(),
    prismaTest.trafficPrediction.deleteMany(),
    prismaTest.aiModel.deleteMany(),
    prismaTest.notificationUser.deleteMany(),
    prismaTest.notification.deleteMany(),
    prismaTest.incident.deleteMany(),
    prismaTest.busLiveLocation.deleteMany(),
    prismaTest.tripGpsLog.deleteMany(),
    prismaTest.trip.deleteMany(),
    prismaTest.keyHandover.deleteMany(),
    prismaTest.busDriverAssignment.deleteMany(),
    prismaTest.busRouteAssignment.deleteMany(),
    prismaTest.shift.deleteMany(),
    prismaTest.schedule.deleteMany(),
    prismaTest.price.deleteMany(),
    prismaTest.routeStop.deleteMany(),
    prismaTest.routeVersion.deleteMany(),
    prismaTest.route.deleteMany(),
    prismaTest.stop.deleteMany(),
    prismaTest.bus.deleteMany(),
    prismaTest.terminal.deleteMany(),
    prismaTest.refreshToken.deleteMany(),
    prismaTest.rolePermission.deleteMany(),
    prismaTest.userRole.deleteMany(),
    prismaTest.permission.deleteMany(),
    prismaTest.role.deleteMany(),
    prismaTest.user.deleteMany(),
  ]);
}

