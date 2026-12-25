import { WorkEntryTimeService } from '../../work-entry-time.service';
import { Test, TestingModule } from '@nestjs/testing';
import { PrismaService } from '@packages/db';
import { CreateWorkEntryHandler } from './create-work-entry.handler';
import {
  CreateWorkEntryCommand,
  CreateWorkEntryInput,
} from './create-work-entry.command';
import { WorkEntryStartedAtBeforeEndedAt } from '../../exceptions/work-entry.exceptions';

describe('CreateWorkEntryHandler', () => {
  let handler: CreateWorkEntryHandler;
  let prisma: { workEntry: { create: jest.Mock } };

  beforeEach(async () => {
    prisma = {
      workEntry: {
        create: jest.fn(),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        WorkEntryTimeService,
        CreateWorkEntryHandler,
        { provide: PrismaService, useValue: prisma },
      ],
    }).compile();

    handler = module.get<CreateWorkEntryHandler>(CreateWorkEntryHandler);
  });

  it('should create a work entry with correct hoursWorked', async () => {
    const dto: CreateWorkEntryInput = {
      title: 'Test Work',
      startedAt: new Date('2025-01-01T08:00:00Z'),
      endedAt: new Date('2025-01-01T12:00:00Z'),
      description: 'Worked on something',
      userId: 'user-123',
      organizationId: 'org-123',
    };

    const command = new CreateWorkEntryCommand(dto);
    const expectedHoursWorked = 4;

    prisma.workEntry.create.mockResolvedValue({
      id: 'we1',
      ...dto,
      hoursWorked: expectedHoursWorked,
    });

    await handler.execute(command);

    expect(prisma.workEntry.create).toHaveBeenCalledWith({
      data: {
        ...dto,
        workDate: new Date('2025-01-01'),
        hoursWorked: expectedHoursWorked,
      },
    });
  });

  it('saves the local work date alongside the UTC instants', async () => {
    const entry = {
      title: 'Morning',
      userId: 'user',
      organizationId: 'org',
      startedAt: new Date('2026-06-30T23:00:00Z'),
      endedAt: new Date('2026-06-30T23:15:00Z'),
    };
    await expect(
      handler.execute(new CreateWorkEntryCommand(entry)),
    ).rejects.toThrow('20:15');
    expect(prisma.workEntry.create).not.toHaveBeenCalled();
    await handler.execute(
      new CreateWorkEntryCommand({ ...entry, timezone: 'Asia/Tokyo' }),
    );
    expect(prisma.workEntry.create).toHaveBeenCalledWith({
      data: { ...entry, hoursWorked: 0.25, workDate: new Date('2026-07-01') },
    });
  });

  it('should throw error if started at is after ended at', async () => {
    const dto: CreateWorkEntryInput = {
      title: 'Test Work',
      startedAt: new Date('2025-01-01T12:00:00Z'),
      endedAt: new Date('2025-01-01T08:00:00Z'),
      userId: 'user-123',
      organizationId: 'org-123',
    };

    const command = new CreateWorkEntryCommand(dto);

    await expect(handler.execute(command)).rejects.toThrow(
      WorkEntryStartedAtBeforeEndedAt,
    );
  });
});
