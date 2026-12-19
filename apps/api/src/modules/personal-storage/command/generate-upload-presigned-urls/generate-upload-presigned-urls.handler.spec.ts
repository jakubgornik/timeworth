import {
  Logger,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { FileStatus, PrismaService } from '@packages/db';
import { STORAGE_LIMITS } from '@packages/types';
import { StorageService } from '../../../storage.service';
import { ConfirmUploadCommand } from '../confirm-upload/confirm-upload.command';
import { ConfirmUploadHandler } from '../confirm-upload/confirm-upload.handler';
import { GenerateUploadPresignedUrlsCommand } from './generate-upload-presigned-urls.command';
import { GenerateUploadPresignedUrlsHandler } from './generate-upload-presigned-urls.handler';

describe('Upload reservation cleanup', () => {
  const now = new Date('2026-07-01T10:00:00Z');
  const userId = 'user-1';
  const command = new GenerateUploadPresignedUrlsCommand(userId, [
    { name: 'new.txt', type: 'text/plain', size: 10 },
  ]);
  const storedFile = {
    findFirst: jest.fn(),
    updateMany: jest.fn(),
    findMany: jest.fn(),
    deleteMany: jest.fn(),
    count: jest.fn(),
    aggregate: jest.fn(),
    createMany: jest.fn(),
  };
  const storage = {
    getFileMetadata: jest.fn(),
    removeFile: jest.fn(),
    getPresignedUploadUrl: jest.fn(),
  };
  let confirm: ConfirmUploadHandler;
  let handler: GenerateUploadPresignedUrlsHandler;

  beforeEach(async () => {
    jest.useFakeTimers().setSystemTime(now);
    const tx = {
      storedFile,
      $queryRaw: jest.fn().mockResolvedValue([{ id: userId }]),
    };
    const module = await Test.createTestingModule({
      providers: [
        GenerateUploadPresignedUrlsHandler,
        ConfirmUploadHandler,
        {
          provide: PrismaService,
          useValue: {
            storedFile,
            $transaction: (operation: (client: typeof tx) => Promise<void>) =>
              operation(tx),
          },
        },
        { provide: StorageService, useValue: storage },
      ],
    }).compile();
    confirm = module.get(ConfirmUploadHandler);
    handler = module.get(GenerateUploadPresignedUrlsHandler);
    storedFile.findMany.mockResolvedValue([]);
    storedFile.count.mockResolvedValue(0);
    storedFile.aggregate.mockResolvedValue({ _sum: { size: 0 } });
    storage.getPresignedUploadUrl.mockResolvedValue({
      uploadUrl: 'signed-url',
      expiresAt: new Date(now.getTime() + 900_000),
    });
  });

  afterEach(() => {
    jest.restoreAllMocks();
    jest.resetAllMocks();
    jest.useRealTimers();
  });

  it('only claims expired pending and failed rows for this user before reading deletion candidates', async () => {
    await handler.execute(command);
    const expired = { userId, uploadUrlExpiresAt: { lte: now } };
    expect(storedFile.updateMany).toHaveBeenCalledWith({
      where: {
        ...expired,
        status: { in: [FileStatus.PENDING, FileStatus.FAILED] },
        deletedAt: null,
      },
      data: { deletedAt: now },
    });
    expect(storedFile.findMany).toHaveBeenCalledWith({
      where: { ...expired, deletedAt: { not: null } },
      select: { id: true, s3Path: true },
    });
    expect(storedFile.updateMany.mock.invocationCallOrder[0]).toBeLessThan(
      storedFile.findMany.mock.invocationCallOrder[0],
    );
    expect(storage.removeFile).not.toHaveBeenCalled();
  });

  it('rejects a late confirmation when cleanup wins during metadata verification', async () => {
    const file = {
      id: 'expired',
      s3Path: 'users/user-1/expired',
      status: FileStatus.PENDING,
      size: 10,
      type: 'text/plain',
    };
    storedFile.findFirst.mockResolvedValue(file);
    storedFile.findMany.mockResolvedValue([file]);
    storedFile.updateMany
      .mockResolvedValueOnce({ count: 1 })
      .mockResolvedValueOnce({ count: 0 });
    storage.getFileMetadata.mockImplementation(async () => {
      await handler.execute(command);
      return { size: file.size, type: file.type };
    });

    await expect(
      confirm.execute(new ConfirmUploadCommand(userId, file.id)),
    ).rejects.toThrow(NotFoundException);
    expect(storage.removeFile).toHaveBeenCalledWith(file.s3Path);
    expect(storedFile.updateMany).toHaveBeenLastCalledWith({
      where: expect.objectContaining({ id: file.id, userId, deletedAt: null }),
      data: { status: FileStatus.UPLOADED },
    });
  });

  it('releases file and byte quota only after object cleanup and before the next reservation', async () => {
    const file = { id: 'expired', s3Path: 'users/user-1/expired' };
    storedFile.findMany.mockResolvedValue([file]);
    let full = true;
    storedFile.deleteMany.mockImplementation(() => {
      full = false;
    });
    storedFile.count.mockImplementation(() =>
      full ? STORAGE_LIMITS.maxUserFiles : STORAGE_LIMITS.maxUserFiles - 1,
    );
    storedFile.aggregate.mockImplementation(() => ({
      _sum: { size: STORAGE_LIMITS.maxUserBytes - (full ? 0 : 10) },
    }));

    await handler.execute(command);

    expect(storage.removeFile).toHaveBeenCalledWith(file.s3Path);
    expect(storage.removeFile.mock.invocationCallOrder[0]).toBeLessThan(
      storedFile.deleteMany.mock.invocationCallOrder[0],
    );
    expect(storedFile.deleteMany).toHaveBeenCalledWith({
      where: { id: file.id, userId, deletedAt: { not: null } },
    });
    expect(storedFile.createMany).toHaveBeenCalledTimes(1);
  });

  it('keeps a failed deletion charged and retries it on the next request', async () => {
    jest.spyOn(Logger.prototype, 'warn').mockImplementation(() => undefined);
    storedFile.findMany.mockResolvedValue([
      { id: 'old', s3Path: 'users/user-1/old' },
    ]);
    storage.removeFile.mockRejectedValueOnce(new Error('Storage unavailable'));
    storedFile.count.mockResolvedValueOnce(STORAGE_LIMITS.maxUserFiles);

    await expect(handler.execute(command)).rejects.toThrow(
      UnprocessableEntityException,
    );
    expect(storedFile.deleteMany).not.toHaveBeenCalled();
    expect(storedFile.createMany).not.toHaveBeenCalled();

    await handler.execute(command);
    expect(storage.removeFile).toHaveBeenCalledTimes(2);
    expect(storedFile.deleteMany).toHaveBeenCalledTimes(1);
    expect(storedFile.createMany).toHaveBeenCalledTimes(1);
  });
});
