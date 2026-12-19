import { isTimeZone } from 'class-validator';
import { Injectable, BadRequestException, HttpException } from '@nestjs/common';
import { ImportWorkEntryInput } from './commands/import-work-entry/import-work-entry.command';
import { ImportWorkEntryValidator } from './utils/import-work-entries.validator';
import { WorkEntryTimeService } from './work-entry-time.service';
import { ImportWorkEntriesEmptyFileException } from './exceptions/work-entry.exceptions';
import { ImportReader } from './import-reader.service';

@Injectable()
export class ImportWorkEntriesService {
  constructor(
    private readonly reader: ImportReader,
    private readonly time: WorkEntryTimeService,
  ) {}

  async parseWorkEntriesFile(
    file: Express.Multer.File,
    userId: string,
    userTimezone: string,
  ): Promise<ImportWorkEntryInput[]> {
    try {
      if (typeof userTimezone !== 'string' || !isTimeZone(userTimezone)) {
        throw new BadRequestException('A valid timezone is required');
      }
      const rawData = await this.reader.read(file.buffer);

      if (!rawData.length) {
        throw new ImportWorkEntriesEmptyFileException();
      }

      return rawData.map((row, index) => {
        const rowIndex = index + 2;
        const { title, description, startedAt, endedAt } =
          ImportWorkEntryValidator.validate(row, rowIndex);

        const startedAtUtc = this.time.fromSpreadsheet(startedAt, userTimezone);
        const endedAtUtc = this.time.fromSpreadsheet(endedAt, userTimezone);

        return {
          title,
          startedAt: startedAtUtc,
          endedAt: endedAtUtc,
          description,
          userId,
          timezone: userTimezone,
        } satisfies ImportWorkEntryInput;
      });
    } catch (error) {
      if (error instanceof ImportWorkEntriesEmptyFileException) {
        throw new BadRequestException(error.message);
      }
      if (error instanceof HttpException) throw error;
      throw new BadRequestException('Invalid or unsupported spreadsheet file', {
        cause: error,
      });
    }
  }
}
