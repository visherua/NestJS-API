import { Module } from '@nestjs/common';
import { FilesController } from './files.controller';
import { MulterModule } from '@nestjs/platform-express';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MinioModule } from '../minio/minio.module';
import { MinioService } from '../minio/minio.service';
import { MinioStorage } from './storage/minio.storage';

@Module({
    imports: [
        MinioModule,
        MulterModule.registerAsync({
            imports: [MinioModule, ConfigModule],
            useFactory: async (minioService: MinioService) => ({
                storage: new MinioStorage(minioService),
            }),
            inject: [MinioService],
        }),
    ],
    controllers: [FilesController],
})
export class FilesModule { }