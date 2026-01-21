import { IsString, IsNotEmpty } from 'class-validator';

export class UploadFileDto {
    @IsString()
    @IsNotEmpty()
    sender: string;

    @IsString()
    @IsNotEmpty()
    senderId: string;
}