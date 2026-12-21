import { IsOptional, IsString, IsUUID, MaxLength, MinLength } from 'class-validator';

export class CreateQuestionDto {
  @IsString() @MinLength(1) @MaxLength(2000) body!: string;
  @IsOptional() @IsUUID() orderItemId?: string;
}
