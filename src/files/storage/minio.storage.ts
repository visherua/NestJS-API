import { StorageEngine } from 'multer';
import { Request } from 'express';
import { MinioService } from '../../minio/minio.service';
import { generateStoragePath } from '../file.utils';
import { BadRequestException } from '@nestjs/common';

export class MinioStorage implements StorageEngine {
    constructor(private readonly minioService: MinioService) { }

    _handleFile(
        req: Request,
        file: Express.Multer.File,
        cb: (error?: any, info?: Partial<Express.Multer.File>) => void,
    ) {
        const { sender, senderId } = req.body;

        if (!sender || !senderId) {
            return cb(
                new BadRequestException(
                    'Fields "sender" and "senderId" must be provided BEFORE the file field in formData',
                ),
            );
        }

        const { path, filename, category } = generateStoragePath(
            sender,
            senderId,
            file.originalname,
            file.mimetype,
        );

        this.minioService.client
            .putObject(
                this.minioService.bucketName,
                path,
                file.stream,
                undefined,
                {
                    'Content-Type': file.mimetype,
                    'X-Amz-Meta-Sender': sender,
                    'X-Amz-Meta-Category': category,
                },
            )
            .then((etag) => {
                cb(null, {
                    path: path,
                    filename: filename,
                    // @ts-ignore
                    category: category,
                    etag: etag.etag,
                });
            })
            .catch((error) => {
                cb(error);
            });
    }

    _removeFile(
        req: Request,
        file: Express.Multer.File,
        cb: (error: Error | null) => void,
    ) {
        // @ts-ignore
        const path = file.path;

        if (path) {
            this.minioService.client
                .removeObject(this.minioService.bucketName, path)
                .then(() => cb(null))
                .catch((err) => cb(err));
        } else {
            cb(null);
        }
    }
}