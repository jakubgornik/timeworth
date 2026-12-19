import { S3Client, S3ServiceException } from '@aws-sdk/client-s3';
import { InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { StorageService } from './storage.service';

describe('StorageService.removeFile', () => {
  const storage = new StorageService(
    new ConfigService({
      SUPABASE_S3_ACCESS_KEY_ID: 'test',
      SUPABASE_S3_SECRET_ACCESS_KEY: 'test',
      SUPABASE_STORAGE_DEFAULT_BUCKET: 'test',
      SUPABASE_S3_REGION: 'test',
    }),
  );

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('accepts a missing object but propagates a missing bucket', async () => {
    const missing = (name: string) =>
      new S3ServiceException({
        name,
        $fault: 'client',
        $metadata: { httpStatusCode: 404 },
      });
    jest
      .spyOn(S3Client.prototype, 'send')
      .mockImplementationOnce(() => {
        throw missing('NoSuchKey');
      })
      .mockImplementationOnce(() => {
        throw missing('NoSuchBucket');
      });

    await expect(storage.removeFile('abandoned')).resolves.toBeUndefined();
    await expect(storage.removeFile('unavailable')).rejects.toThrow(
      InternalServerErrorException,
    );
  });
});
