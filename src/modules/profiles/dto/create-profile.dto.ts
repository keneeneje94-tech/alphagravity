import { IsString, IsOptional, IsArray, IsNumber } from 'class-validator';

export class CreateProfileDto {
    @IsString()
    @IsOptional()
    fullName?: string;

    @IsString()
    @IsOptional()
    displayName?: string;

    @IsString()
    @IsOptional()
    bio?: string;

    @IsOptional()
    location?: any;

    @IsArray()
    @IsOptional()
    skills?: string[];

    @IsNumber()
    @IsOptional()
    hourlyRate?: number;
}
