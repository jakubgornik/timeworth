import { WorkEntryTimeService } from '../../work-entry-time.service';
import { PrismaService } from '@packages/db';
import { CreateWorkEntryCommand } from './create-work-entry.command';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';

@CommandHandler(CreateWorkEntryCommand)
export class CreateWorkEntryHandler implements ICommandHandler<CreateWorkEntryCommand> {
  constructor(
    private readonly prisma: PrismaService,
    private readonly time: WorkEntryTimeService,
  ) {}

  async execute({ createWorkEntryDto }: CreateWorkEntryCommand): Promise<void> {
    const { title, description, startedAt, endedAt, userId, organizationId } =
      createWorkEntryDto;
    const { hoursWorked, workDate } =
      this.time.validatePeriod(createWorkEntryDto);
    await this.prisma.workEntry.create({
      data: {
        title,
        description,
        startedAt,
        endedAt,
        userId,
        organizationId,
        hoursWorked,
        workDate,
      },
    });
  }
}
