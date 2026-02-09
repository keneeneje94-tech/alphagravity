import { Controller, Post, UploadedFile, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { S3Service } from './s3.service';

@Controller('uploads')
export class UploadsController {
    constructor(private readonly s3Service: S3Service) { }

    @Post('image')
    @UseInterceptors(FileInterceptor('file', {
        storage: memoryStorage(),
    }))
    async uploadFile(@UploadedFile() file: Express.Multer.File) {
        const url = await this.s3Service.uploadFile(file);
        return { url };
    }
}
