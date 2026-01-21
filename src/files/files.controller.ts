import {
    Controller,
    Post,
    UseInterceptors,
    UploadedFiles,
    Body,
    UseGuards,
} from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
import { MinioService } from '../minio/minio.service';
import { MinioStorage } from './storage/minio.storage';
import { UploadFileDto } from './dto/upload-file.dto';
import { AuthGuard } from 'nest-keycloak-connect';

@Controller('files')
export class FilesController {
    constructor(private readonly minioService: MinioService) { }

    @Post('upload')
    @UseInterceptors(FilesInterceptor('files'))
    async uploadFile(
        @UploadedFiles() files: Array<Express.Multer.File & { category: string, path: string }>,
        @Body() dto: UploadFileDto,
    ) {
        return files.map((file) => ({
            originalName: file.originalname,
            storedName: file.filename,
            path: file.path,
            category: file.category,
            bucket: this.minioService.bucketName,
            url: `/${this.minioService.bucketName}/${file.path}`
        }));
    }
}