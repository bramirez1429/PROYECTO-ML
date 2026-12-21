import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsEmail,
  IsInt,
  IsNotEmpty,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';

class CreateOrderItemDto {
  @IsUUID() productId!: string;
  @IsInt() @Min(1) @Max(1000) quantity!: number;
}

export class CreateOrderDto {
  @IsString() @IsNotEmpty() @MaxLength(120) buyerName!: string;
  @IsEmail() @MaxLength(254) buyerEmail!: string;
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => CreateOrderItemDto)
  items!: CreateOrderItemDto[];
}
