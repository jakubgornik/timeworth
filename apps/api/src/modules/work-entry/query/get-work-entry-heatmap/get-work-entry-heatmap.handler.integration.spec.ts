import { randomUUID } from 'node:crypto';
import { Test } from '@nestjs/testing';
import { Prisma, PrismaService } from '@packages/db';
import { GetWorkEntryHeatmapHandler } from './get-work-entry-heatmap.handler';
import { GetWorkEntryHeatmapQuery } from './get-work-entry-heatmap.query';

async function createOrganization(tx: Prisma.TransactionClient) {
  const managerId = randomUUID();
  await tx.user.create({
    data: {
      id: managerId,
      email: `${managerId}@example.test`,
      role: 'MANAGER',
    },
  });
  const { id } = await tx.organization.create({
    data: { name: managerId, inviteCode: randomUUID(), managerId },
  });
  await tx.user.update({
    where: { id: managerId },
    data: { organizationId: id },
  });
  return { organizationId: id, userId: managerId };
}

describe('Work entry heatmap', () => {
  const prisma = new PrismaService();

  afterAll(() => prisma.$disconnect());

  it('groups stored work dates within the organization and optional user', async () => {
    const rollback = new Error('Roll back heatmap fixtures');
    const test = prisma.$transaction(async (tx) => {
      const manager = await createOrganization(tx);
      const other = await createOrganization(tx);
      const employee = {
        organizationId: manager.organizationId,
        userId: randomUUID(),
      };
      await tx.user.create({
        data: {
          id: employee.userId,
          email: `${employee.userId}@example.test`,
          organizationId: employee.organizationId,
        },
      });

      // Tokyo shifts starting at 08:00 have a UTC start on the preceding day.
      const entry = (
        member: typeof manager,
        date: string,
        hoursWorked: number,
      ) => {
        const workDate = new Date(date);
        const startedAt = new Date(workDate.getTime() - 3_600_000);
        return {
          ...member,
          title: 'Shift',
          workDate,
          startedAt,
          hoursWorked,
          endedAt: new Date(startedAt.getTime() + hoursWorked * 3_600_000),
        };
      };
      await tx.workEntry.createMany({
        data: [
          entry(manager, '2023-12-31', 1),
          entry(manager, '2024-01-01', 2),
          entry(employee, '2024-01-01', 1.25),
          entry(other, '2024-01-01', 9),
          entry(manager, '2024-02-29', 2),
          entry(manager, '2024-12-31', 4),
          entry(manager, '2025-01-01', 6),
        ],
      });
      const module = await Test.createTestingModule({
        providers: [
          GetWorkEntryHeatmapHandler,
          { provide: PrismaService, useValue: tx },
        ],
      }).compile();
      const handler = module.get(GetWorkEntryHeatmapHandler);
      const get = (selectedUserId?: string) =>
        handler.execute(
          new GetWorkEntryHeatmapQuery(
            { year: 2024, selectedUserId },
            manager.organizationId,
          ),
        );

      await expect(get()).resolves.toEqual([
        { date: '2024-01-01', hours: 3.25, sessionCount: 2 },
        { date: '2024-02-29', hours: 2, sessionCount: 1 },
        { date: '2024-12-31', hours: 4, sessionCount: 1 },
      ]);
      await expect(get(employee.userId)).resolves.toEqual([
        { date: '2024-01-01', hours: 1.25, sessionCount: 1 },
      ]);
      await expect(get(other.userId)).resolves.toEqual([]);
      throw rollback;
    });
    try {
      await test;
    } catch (error) {
      if (error !== rollback) throw error;
    }
  });
});
