import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import {
    AuthGuard,
    KeycloakConnectModule,
    ResourceGuard,
    RoleGuard,
    TokenValidation,
    PolicyEnforcementMode,
} from 'nest-keycloak-connect';

@Module({
    imports: [
        KeycloakConnectModule.registerAsync({
            imports: [ConfigModule],
            useFactory: (configService: ConfigService) => ({
                authServerUrl: configService.getOrThrow<string>('KEYCLOAK_AUTH_SERVER_URL'),
                realm: configService.getOrThrow<string>('KEYCLOAK_REALM'),
                clientId: configService.getOrThrow<string>('KEYCLOAK_CLIENT_ID'),
                secret: configService.getOrThrow<string>('KEYCLOAK_SECRET'),
                policyEnforcement: PolicyEnforcementMode.PERMISSIVE,
                tokenValidation: TokenValidation.OFFLINE,
            }),
            inject: [ConfigService],
        }),
    ],
    providers: [
        {
            provide: APP_GUARD,
            useClass: AuthGuard,
        },
        {
            provide: APP_GUARD,
            useClass: ResourceGuard,
        },
        {
            provide: APP_GUARD,
            useClass: RoleGuard,
        },
    ],
    exports: [KeycloakConnectModule],
})
export class AuthModule { }