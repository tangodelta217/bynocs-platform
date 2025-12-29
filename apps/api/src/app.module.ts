/**
 * BYNOCS Clone - Root App Module (Gate H)
 * With global authentication guards
 */

import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { APP_GUARD } from '@nestjs/core';

import { HealthModule } from './modules/health/health.module';
import { AuthModule } from './modules/auth/auth.module';
import { PatientsModule } from './modules/patients/patients.module';
import { SessionsModule } from './modules/sessions/sessions.module';
import { QuestionnaireModule } from './modules/questionnaire/questionnaire.module';
import { ReportsModule } from './modules/reports/reports.module';
import { CalibrationModule } from './modules/calibration/calibration.module';
import { JwtAuthGuard, RolesGuard } from './modules/auth/guards';

@Module({
    imports: [
        // Configuration
        ConfigModule.forRoot({
            isGlobal: true,
            envFilePath: ['.env.local', '.env'],
        }),

        // Database
        TypeOrmModule.forRoot({
            type: 'postgres',
            host: process.env.DB_HOST || 'localhost',
            port: parseInt(process.env.DB_PORT || '5432', 10),
            username: process.env.DB_USER || 'bynocs',
            password: process.env.DB_PASSWORD || 'bynocs_dev',
            database: process.env.DB_NAME || 'bynocs_dev',
            autoLoadEntities: true,
            synchronize: true,
            retryAttempts: 3,
            retryDelay: 3000,
        }),

        // Core modules
        HealthModule,
        AuthModule,

        // Business modules
        PatientsModule,
        SessionsModule,
        QuestionnaireModule,
        ReportsModule,
        CalibrationModule,
    ],
    providers: [
        // Global guards - applied to all routes
        {
            provide: APP_GUARD,
            useClass: JwtAuthGuard,
        },
        {
            provide: APP_GUARD,
            useClass: RolesGuard,
        },
    ],
})
export class AppModule { }
