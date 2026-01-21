export class UserProfileDto {
    id: string;
    username: string;
    email: string;
    emailVerified: boolean;
    fullName: string;
    roles: string[];
}