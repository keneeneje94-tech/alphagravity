import { IsString, IsOptional, IsNumber, IsBoolean, IsEnum } from 'class-validator';
import { ListingType } from '../../listings/entities/listing.entity';

export class SearchQueryDto {
    @IsEnum(ListingType)
    @IsOptional()
    type?: ListingType;

    @IsNumber()
    @IsOptional()
    lat?: number;

    @IsNumber()
    @IsOptional()
    lng?: number;

    @IsNumber()
    @IsOptional()
    radiusInKm?: number; // Default 5km

    @IsString()
    @IsOptional()
    q?: string; // Keyword search (e.g. "plumber", "2 bedroom")
}
