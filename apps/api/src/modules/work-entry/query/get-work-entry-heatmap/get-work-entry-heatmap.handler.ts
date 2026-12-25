import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { PrismaService } from '@packages/db';
import { IWorkEntryDaySummary } from '@packages/types';
import { GetWorkEntryHeatmapQuery } from './get-work-entry-heatmap.query';

@QueryHandler(GetWorkEntryHeatmapQuery)
export class GetWorkEntryHeatmapHandler implements IQueryHandler<GetWorkEntryHeatmapQuery> {
  constructor(private readonly prisma: PrismaService) {}

  async execute({
    dto,
    organizationId,
  }: GetWorkEntryHeatmapQuery): Promise<IWorkEntryDaySummary[]> {
    const { year, selectedUserId } = dto;
    const days = await this.prisma.workEntry.groupBy({
      by: ['workDate'],
      where: {
        organizationId,
        userId: selectedUserId,
        workDate: {
          gte: new Date(Date.UTC(year, 0, 1)),
          lt: new Date(Date.UTC(year + 1, 0, 1)),
        },
      },
      _sum: { hoursWorked: true },
      _count: { _all: true },
      orderBy: { workDate: 'asc' },
    });

    return days.map(({ workDate, _sum, _count }) => ({
      date: workDate.toISOString().slice(0, 10),
      hours: _sum.hoursWorked ?? 0,
      sessionCount: _count._all,
    }));
  }
}
