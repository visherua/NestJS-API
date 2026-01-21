import { extname } from 'path';

export enum FileCategory {
    MEDIA = 'media',
    LOGS = 'logs',
    OTHER = 'other',
}

export function detectFileCategory(mimetype: string): FileCategory {
    if (mimetype.startsWith('video/') || mimetype.startsWith('image/')) {
        return FileCategory.MEDIA;
    }
    if (
        mimetype.startsWith('text/') ||
        mimetype.includes('log') ||
        mimetype.includes('json')
    ) {
        return FileCategory.LOGS;
    }
    return FileCategory.OTHER;
}

export function generateStoragePath(
    sender: string,
    senderId: string,
    originalName: string,
    mimetype: string,
): { path: string; filename: string; category: FileCategory } {
    const category = detectFileCategory(mimetype);
    const timestamp = new Date().toISOString();
    const sanitizedOriginalName = originalName.replace(/[^a-zA-Z0-9.-]/g, '_');

    const finalName = sanitizedOriginalName.length > 0
        ? sanitizedOriginalName
        : `upload${extname(originalName) || '.bin'}`;

    const storageFilename = `${timestamp}_${finalName}`;
    const path = `${sender}/${senderId}/${category}/${storageFilename}`;

    return {
        path,
        filename: storageFilename,
        category,
    };
}