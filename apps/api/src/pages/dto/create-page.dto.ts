import { ArrayMinSize, IsArray, IsNotEmpty, IsObject, IsString } from 'class-validator';

// For MVP, path will likely always be '/' for the main page
export class SectionDto {
  @IsNotEmpty()
  @IsString()
  type: string;

  @IsObject()
  props: Record<string, any>; // Flexible object for section properties
}

export class CreatePageDto {
  @IsNotEmpty()
  @IsString()
  siteId: string; // The ID of the parent site

  @IsNotEmpty()
  @IsString()
  path: string; // e.g., "/" for homepage, "/about" for about page

  @IsArray()
  @ArrayMinSize(0)
  sections: SectionDto[];
}
