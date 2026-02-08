import { PartialType } from '@nestjs/mapped-types';
import { ArrayMinSize, IsArray, IsObject, IsOptional, IsString } from 'class-validator';
import { CreatePageDto, SectionDto } from './create-page.dto';

export class UpdatePageDto extends PartialType(CreatePageDto) {
  @IsOptional()
  @IsArray()
  @ArrayMinSize(0)
  sections?: SectionDto[];
}
