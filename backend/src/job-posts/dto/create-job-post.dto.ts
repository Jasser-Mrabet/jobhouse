import { IsString, IsNumber, IsArray, IsOptional, Min } from 'class-validator';

export class CreateJobPostDto {
  @IsString()
  title: string;

  @IsString()
  description: string;

  @IsNumber()
  @Min(1)
  budget: number;

  @IsString()
  category: string;

  @IsArray()
  @IsString({ each: true })
  skills: string[];

  @IsString()
  duration: string;

  @IsString()
  company: string;

  @IsOptional()
  @IsString()
  status?: 'open' | 'closed' | 'in-progress';
}
