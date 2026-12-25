import { IWorkEntryHeatmapQuery } from '@packages/types';
import { Type } from 'class-transformer';
import {
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator';

export class GetWorkEntryHeatmapDto implements IWorkEntryHeatmapQuery {
  @Type(() => Number)
  @IsInt()
  @Min(1000)
  @Max(9999)
  year: number;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  selectedUserId?: string;
}
