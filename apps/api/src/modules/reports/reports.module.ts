/**
 * BYNOCS Clone - Reports Module
 */

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Patient } from '../patients/entities/patient.entity';
import { Session } from '../sessions/entities/session.entity';
import { QuestionnaireResponse } from '../questionnaire/entities/questionnaire-response.entity';
import { ReportsService } from './reports.service';
import { ReportsController } from './reports.controller';

@Module({
    imports: [
        TypeOrmModule.forFeature([Patient, Session, QuestionnaireResponse]),
    ],
    controllers: [ReportsController],
    providers: [ReportsService],
    exports: [ReportsService],
})
export class ReportsModule { }
