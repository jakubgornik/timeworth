import { BadRequestException } from '@nestjs/common';

export class ImportWorkEntryValidator {
  static validate(
    row: Record<string, unknown>,
    rowNum: number,
  ): {
    startedAt: unknown;
    endedAt: unknown;
    title: string;
    description: string;
  } {
    const {
      Title: title,
      Description: description,
      'Start Date': rawStartedAt,
      'End Date': rawEndedAt,
    } = row;

    if (!title || !rawStartedAt || !rawEndedAt) {
      throw new BadRequestException(`Missing required fields at row ${rowNum}`);
    }

    return {
      title: String(title),
      description: description ? String(description) : '',
      startedAt: rawStartedAt,
      endedAt: rawEndedAt,
    };
  }
}
