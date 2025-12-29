/**
 * BYNOCS Clone - Calibration Module (API)
 */

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { CalibrationProfile } from './entities/calibration-profile.entity';
import { CalibrationController } from './calibration.controller';
import { CalibrationService } from './calibration.service';

@Module({
    imports: [TypeOrmModule.forFeature([CalibrationProfile])],
    controllers: [CalibrationController],
    providers: [CalibrationService],
    exports: [CalibrationService],
})
export class CalibrationModule { }
