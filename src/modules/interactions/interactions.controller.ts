import { Controller, Post, Body, BadRequestException, UseGuards, Request } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { InteractionsService } from './interactions.service';
import { InteractionType } from './entities/interaction.entity';

@Controller('interactions')
export class InteractionsController {
    constructor(private readonly interactionsService: InteractionsService) { }

    @UseGuards(AuthGuard('jwt'))
    @Post('contact')
    async contact(@Request() req, @Body() body: { listingId: string, type: InteractionType }) {
        if (!body.listingId) throw new BadRequestException('Listing ID required');

        return this.interactionsService.logInteraction(
            req.user,
            body.listingId,
            body.type || InteractionType.WHATSAPP_CLICK
        );
    }
}
