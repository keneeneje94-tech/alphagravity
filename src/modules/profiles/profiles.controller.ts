import { Controller, Get, Post, Body, Param, UseGuards, Request } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ProfilesService } from './profiles.service';
import { CreateProfileDto } from './dto/create-profile.dto';

@Controller('profiles')
export class ProfilesController {
    constructor(private readonly profilesService: ProfilesService) { }

    @UseGuards(AuthGuard('jwt'))
    @Post('me')
    async createMine(@Request() req, @Body() dto: CreateProfileDto) {
        return this.profilesService.createOrUpdate(req.user, dto);
    }

    @UseGuards(AuthGuard('jwt'))
    @Get('me')
    async getMine(@Request() req) {
        return this.profilesService.findByUser(req.user.id);
    }

    @Get(':userId')
    async getByUserId(@Param('userId') userId: string) {
        return this.profilesService.findByUser(userId);
    }
}
