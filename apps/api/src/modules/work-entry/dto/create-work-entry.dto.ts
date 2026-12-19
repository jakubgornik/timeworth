import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ICreateWorkEntryDto } from '@packages/types';
import { Type } from 'class-transformer';
import {
  IsDate,
  IsOptional,
  IsString,
  IsTimeZone,
  ValidateIf,
} from 'class-validator';

export class CreateWorkEntryDto implements ICreateWorkEntryDto {
  @ApiProperty()
  @IsString()
  title: string;

  @ApiProperty()
  @Type(() => Date)
  @IsDate()
  startedAt: Date;

  @ApiProperty()
  @Type(() => Date)
  @IsDate()
  endedAt: Date;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ default: 'UTC' })
  @ValidateIf((_, value) => value !== undefined)
  @IsTimeZone()
  timezone?: string;
}
