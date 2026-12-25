import { ForbiddenException } from '@nestjs/common';
import { GetWorkEntryHeatmapQuery } from './query/get-work-entry-heatmap/get-work-entry-heatmap.query';
import { Test } from '@nestjs/testing';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { WorkEntryService } from './work-entry.service';
import { ExportService } from '../export.service';
import { ImportWorkEntriesService } from './import-work-entries.service';
import { AuthenticatedUser } from '../../shared/auth/authenticated-user';
import { CreateWorkEntryCommand } from './commands/create-work-entry/create-work-entry.command';

describe('WorkEntryService authorization', () => {
  const queryBus = { execute: jest.fn() };
  const commandBus = { execute: jest.fn() };
  let service: WorkEntryService;

  beforeEach(async () => {
    jest.clearAllMocks();
    const module = await Test.createTestingModule({
      providers: [
        WorkEntryService,
        { provide: CommandBus, useValue: commandBus },
        { provide: QueryBus, useValue: queryBus },
        { provide: ExportService, useValue: {} },
        { provide: ImportWorkEntriesService, useValue: {} },
      ],
    }).compile();
    service = module.get(WorkEntryService);
  });

  const user: AuthenticatedUser = {
    userId: 'user-1',
    email: 'user@example.com',
    role: 'EMPLOYEE',
    organizationId: 'org-1',
    organizationManagerId: 'manager-1',
  };
  it('limits heatmap access to the authenticated organization manager', async () => {
    const dto = { year: 2024 };
    await expect(service.getHeatmap(dto, user)).rejects.toThrow(
      ForbiddenException,
    );
    await expect(
      service.getHeatmap(dto, { ...user, role: 'MANAGER' }),
    ).rejects.toThrow(ForbiddenException);
    expect(queryBus.execute).not.toHaveBeenCalled();

    await service.getHeatmap(dto, {
      ...user,
      userId: 'manager-1',
      role: 'MANAGER',
    });
    expect(queryBus.execute).toHaveBeenCalledWith(
      new GetWorkEntryHeatmapQuery(dto, 'org-1'),
    );
  });

  it('should replace client-supplied identity with the authenticated user', async () => {
    const dto = {
      title: 'Work',
      startedAt: new Date('2026-10-19T08:00:00Z'),
      endedAt: new Date('2026-10-19T09:00:00Z'),
      userId: 'another-user',
      organizationId: 'another-organization',
    };

    await service.createWorkEntry(dto, user);

    expect(commandBus.execute).toHaveBeenCalledWith(
      new CreateWorkEntryCommand({
        ...dto,
        userId: 'user-1',
        organizationId: 'org-1',
      }),
    );
  });
});
