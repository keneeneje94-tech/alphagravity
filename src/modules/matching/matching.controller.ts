import { Controller, Get, Query } from '@nestjs/common';
import { MatchingService } from './matching.service';
import { SearchQueryDto } from './dto/search-query.dto';

@Controller('match')
export class MatchingController {
    constructor(private readonly matchingService: MatchingService) { }

    @Get('search')
    async search(@Query() query: SearchQueryDto) {
        return this.matchingService.search(query);
    }
}
