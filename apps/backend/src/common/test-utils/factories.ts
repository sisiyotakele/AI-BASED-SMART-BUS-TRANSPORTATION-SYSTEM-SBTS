import { BusMaintenanceStatus, DayOfWeek, TripStatus } from '@prisma/client';
import { prismaTest } from './test-db';

let seq = 1;
const nextSeq = () => seq++;

export async function createUser(overrides: Record<string, any> = {}) {
  const n = nextSeq();
  return prismaTest.user.create({
    data: {
      fullName: overrides.fullName ?? `Test User ${n}`,
      email: overrides.email ?? `testuser${n}@sbts.com`,
      phone: overrides.phone ?? `+25191100${String(n).padStart(4, '0')}`,
      passwordHash: overrides.passwordHash ?? '$2a$10$testHashPlaceholder000000000000000000000000000',
      isActive: overrides.isActive ?? true,
      ...overrides,
    },
  });
}

export async function createTerminal(overrides: Record<string, any> = {}) {
  const n = nextSeq();
  return prismaTest.terminal.create({
    data: {
      terminalName: overrides.terminalName ?? `Test Terminal ${n}`,
      address: overrides.address ?? `Address ${n}, Addis Ababa`,
      latitude: overrides.latitude ?? 9.02,
      longitude: overrides.longitude ?? 38.76,
      capacity: overrides.capacity ?? 30,
      status: overrides.status ?? 'active',
      ...overrides,
    },
  });
}

export async function createBus(overrides: Record<string, any> = {}) {
  const n = nextSeq();
  return prismaTest.bus.create({
    data: {
      plateNumber: overrides.plateNumber ?? `AA-TEST-${String(n).padStart(4, '0')}`,
      model: overrides.model ?? 'Yutong ZK6122H9',
      capacity: overrides.capacity ?? 50,
      maintenanceStatus: overrides.maintenanceStatus ?? BusMaintenanceStatus.operational,
      terminalId: overrides.terminalId ?? null,
      ...overrides,
    },
  });
}

export async function createStop(overrides: Record<string, any> = {}) {
  const n = nextSeq();
  return prismaTest.stop.create({
    data: {
      stopName: overrides.stopName ?? `Test Stop ${n}`,
      stopCode: overrides.stopCode ?? `TST-${String(n).padStart(4, '0')}`,
      latitude: overrides.latitude ?? 9.02,
      longitude: overrides.longitude ?? 38.76,
      terminalId: overrides.terminalId ?? null,
      ...overrides,
    },
  });
}

export async function createRoute(overrides: Record<string, any> = {}) {
  const n = nextSeq();
  const startTerminalId = overrides.startTerminalId ?? (await createTerminal()).id;
  const endTerminalId = overrides.endTerminalId ?? (await createTerminal()).id;
  return prismaTest.route.create({
    data: {
      routeName: overrides.routeName ?? `Test Route ${n}`,
      startTerminalId,
      endTerminalId,
      status: overrides.status ?? 'active',
      ...overrides,
    },
  });
}

export async function createRouteVersion(overrides: Record<string, any> = {}) {
  const n = nextSeq();
  const routeId = overrides.routeId ?? (await createRoute()).id;
  return prismaTest.routeVersion.create({
    data: {
      routeId,
      versionNumber: overrides.versionNumber ?? n,
      versionName: overrides.versionName ?? `v${n}.0`,
      direction: overrides.direction ?? 'forward',
      isPrimary: overrides.isPrimary ?? true,
      isActive: overrides.isActive ?? true,
      ...overrides,
    },
  });
}

export async function createSchedule(overrides: Record<string, any> = {}) {
  const n = nextSeq();
  const version = overrides.versionId
    ? await prismaTest.routeVersion.findUnique({ where: { id: overrides.versionId } })
    : await createRouteVersion();
  const routeId = overrides.routeId ?? version!.routeId;
  return prismaTest.schedule.create({
    data: {
      routeId,
      versionId: overrides.versionId ?? version!.id,
      scheduleName: overrides.scheduleName ?? `Test Schedule ${n}`,
      dayOfWeek: overrides.dayOfWeek ?? DayOfWeek.monday,
      departureTime: overrides.departureTime ?? new Date('1970-01-01T08:00:00.000Z'),
      isActive: overrides.isActive ?? true,
      ...overrides,
    },
  });
}

export async function createShift(overrides: Record<string, any> = {}) {
  const n = nextSeq();
  const driverId = overrides.driverId ?? (await createUser()).id;
  return prismaTest.shift.create({
    data: {
      driverId,
      shiftName: overrides.shiftName ?? `Test Shift ${n}`,
      shiftStart: overrides.shiftStart ?? new Date('1970-01-01T06:00:00.000Z'),
      shiftEnd: overrides.shiftEnd ?? new Date('1970-01-01T14:00:00.000Z'),
      shiftDate: overrides.shiftDate ?? new Date(),
      isActive: overrides.isActive ?? true,
      ...overrides,
    },
  });
}

export async function createTrip(overrides: Record<string, any> = {}) {
  const busId = overrides.busId ?? (await createBus()).id;
  const driverId = overrides.driverId ?? (await createUser()).id;
  const versionId = overrides.versionId ?? (await createRouteVersion()).id;
  const now = new Date();
  return prismaTest.trip.create({
    data: {
      busId,
      driverId,
      versionId,
      scheduledStart: overrides.scheduledStart ?? now,
      scheduledEnd: overrides.scheduledEnd ?? new Date(now.getTime() + 60 * 60 * 1000),
      status: overrides.status ?? TripStatus.scheduled,
      ...overrides,
    },
  });
}

