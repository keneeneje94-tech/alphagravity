import { IsEnum, IsNotEmpty, IsOptional, IsJSON } from 'class-validator';
import { ListingType } from '../entities/listing.entity';

export class CreateListingDto {
    @IsEnum(ListingType)
    type: ListingType;

    @IsNotEmpty()
    attributes: any;

    @IsOptional()
    location?: any;
}
