import { Controller, Get, Post, Body, Param, UseGuards, Request } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ListingsService } from './listings.service';
import { CreateListingDto } from './dto/create-listing.dto';

@Controller('listings')
export class ListingsController {
    constructor(private readonly listingsService: ListingsService) { }

    @UseGuards(AuthGuard('jwt'))
    @Post()
    async create(@Request() req, @Body() dto: CreateListingDto) {
        return this.listingsService.create(req.user, dto);
    }

    @Get()
    async findAll() {
        return this.listingsService.findAll();
    }

    @UseGuards(AuthGuard('jwt'))
    @Get('my')
    async findMy(@Request() req) {
        return this.listingsService.findMyListings(req.user.id);
    }
}
