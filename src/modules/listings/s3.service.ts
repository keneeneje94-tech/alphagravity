import { Injectable, Logger } from '@nestjs/common';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { v4 as uuidv4 } from 'uuid';
import { extname } from 'path';

@Injectable()
export class S3Service {
    private readonly logger = new Logger(S3Service.name);
    private readonly s3Client: S3Client;
    private readonly bucketName = process.env.AWS_BUCKET_NAME;
    private readonly region = process.env.AWS_REGION || 'us-east-1';

    constructor() {
        if (process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY) {
            this.s3Client = new S3Client({
                region: this.region,
                credentials: {
                    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
                    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
                },
            });
        } else {
            this.logger.warn('AWS Credentials not found. S3Service will fail or mock uploads.');
        }
    }

    async uploadFile(file: Express.Multer.File): Promise<string> {
        if (!this.s3Client) {
            this.logger.warn('S3 Client not initialized. Returning mock URL.');
            return `/uploads/mock-${file.originalname}`;
        }

        const fileExt = extname(file.originalname);
        const randomName = `${uuidv4()}${fileExt}`;
        const key = `listings/${randomName}`;

        try {
            await this.s3Client.send(new PutObjectCommand({
                Bucket: this.bucketName,
                Key: key,
                Body: file.buffer,
                ContentType: file.mimetype,
                ACL: 'public-read', // Ensure bucket allows this or use signed URLs
            }));

            const url = `https://${this.bucketName}.s3.${this.region}.amazonaws.com/${key}`;
            this.logger.log(`File uploaded to S3: ${url}`);
            return url;
        } catch (error) {
            this.logger.error(`S3 Upload failed: ${error.message}`, error.stack);
            throw new Error('Failed to upload image to S3');
        }
    }
}
