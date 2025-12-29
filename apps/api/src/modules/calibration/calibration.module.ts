/**
 * BYNOCS Clone - Calibration Module
 */

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CalibrationProfile } from './entities/calibration-profile.entity';
import { CalibrationService } from './calibration.service';
import { CalibrationController } from './calibration.controller';

@Module({
    imports: [TypeOrmModule.forFeature([CalibrationProfile])],
    controllers: [CalibrationController],
    providers: [CalibrationService],
    exports: [CalibrationService],
})
export class CalibrationModule { }
