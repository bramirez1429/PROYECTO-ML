import { IsIn, IsInt, IsNotEmpty, IsString, MaxLength, Min } from 'class-validator';

export const PRODUCT_CATEGORIES = [
  'girls',
  'boys',
  'women',
  'men',
  'jeans',
  'dresses',
  'skirts',
] as const;
export type ProductCategory = (typeof PRODUCT_CATEGORIES)[number];

export class CreateProductDto {
  @IsString() @IsNotEmpty() @MaxLength(40) sku!: string;
  @IsString() @IsNotEmpty() @MaxLength(120) name!: string;
  @IsIn(PRODUCT_CATEGORIES) category!: ProductCategory;
  @IsInt() @Min(0) price!: number;
  @IsInt() @Min(0) stock!: number;
  @IsString() @IsNotEmpty() @MaxLength(500) description!: string;
}
