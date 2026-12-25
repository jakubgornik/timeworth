import { Query } from '@nestjs/cqrs';
import { IWorkEntryDaySummary, IWorkEntryHeatmapQuery } from '@packages/types';

export class GetWorkEntryHeatmapQuery extends Query<IWorkEntryDaySummary[]> {
  constructor(
    public readonly dto: IWorkEntryHeatmapQuery,
    public readonly organizationId: string,
  ) {
    super();
  }
}
