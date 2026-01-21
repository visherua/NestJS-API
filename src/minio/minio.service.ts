import { Injectable, OnModuleInit, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as Minio from 'minio';

@Injectable()
export class MinioService implements OnModuleInit {
    private readonly logger = new Logger(MinioService.name);
    public readonly client: Minio.Client;
    public readonly bucketName: string;

    constructor(private readonly configService: ConfigService) {
        this.bucketName = this.configService.getOrThrow<string>('MINIO_BUCKET', 'default');

        this.client = new Minio.Client({
            endPoint: this.configService.getOrThrow<string>('MINIO_ENDPOINT'),
            port: parseInt(this.configService.getOrThrow<string>('MINIO_PORT')),
            useSSL: this.configService.get<string>('MINIO_USE_SSL') === 'true',
            accessKey: this.configService.getOrThrow<string>('MINIO_ACCESS_KEY'),
            secretKey: this.configService.getOrThrow<string>('MINIO_SECRET_KEY'),
        });
    }

    async onModuleInit() {
        await this.ensureBucketExists();
    }

    private async ensureBucketExists() {
        try {
            const exists = await this.client.bucketExists(this.bucketName);
            if (!exists) {
                await this.client.makeBucket(this.bucketName);
                this.logger.log(`Bucket '${this.bucketName}' created successfully.`);
            } else {
                this.logger.log(`Bucket '${this.bucketName}' already exists.`);
            }

            const policy = {
                Version: '2012-10-17',
                Statement: [
                    {
                        Effect: 'Allow',
                        Principal: { AWS: ['*'] },
                        Action: ['s3:GetObject'],
                        Resource: [`arn:aws:s3:::${this.bucketName}/*`],
                    },
                ],
            };

            await this.client.setBucketPolicy(this.bucketName, JSON.stringify(policy));
            this.logger.log(`Public access policy (readonly) applied to bucket: ${this.bucketName}`);

        } catch (error) {
            this.logger.error(`Error during MinIO initialization: ${error.message}`, error.stack);
        }
    }
}