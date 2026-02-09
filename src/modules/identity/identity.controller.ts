import { Body, Controller, Post } from '@nestjs/common';
import { IdentityService } from './identity.service';
import { SendOtpDto } from './dto/send-otp.dto';
import { VerifyOtpDto } from './dto/verify-otp.dto';

@Controller('auth')
export class IdentityController {
    constructor(private readonly identityService: IdentityService) { }

    @Post('otp/send')
    async sendOtp(@Body() dto: SendOtpDto) {
        return this.identityService.sendOtp(dto.phoneNumber);
    }

    @Post('otp/verify')
    async verifyOtp(@Body() dto: VerifyOtpDto) {
        return this.identityService.verifyOtp(dto.phoneNumber, dto.code);
    }
}
