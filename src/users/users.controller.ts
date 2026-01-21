import { Controller, Get } from '@nestjs/common';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { UserProfileDto } from './dto/user-profile.dto';

@Controller()
export class UsersController {

    @Get('me')
    getMe(@CurrentUser() user: any): UserProfileDto {
        const realmRoles = user.realm_access?.roles || [];

        return {
            id: user.sub,
            username: user.preferred_username,
            email: user.email,
            emailVerified: user.email_verified,
            fullName: user.name || `${user.given_name} ${user.family_name}`,
            roles: realmRoles,
        };
    }
}