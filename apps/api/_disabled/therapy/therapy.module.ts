/**
 * BYNOCS Clone - Therapy Module
 */

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { TherapySession } from './entities/therapy-session.entity';
import { TherapyService } from './therapy.service';
import { TherapyController } from './therapy.controller';
import { PatientsModule } from '../patients/patients.module';

@Module({
    imports: [
        TypeOrmModule.forFeature([TherapySession]),
        PatientsModule,
    ],
    controllers: [TherapyController],
    providers: [TherapyService],
    exports: [TherapyService],
})
export class TherapyModule { }
