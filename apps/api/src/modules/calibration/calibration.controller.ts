/**
 * BYNOCS Clone - Calibration Controller
 */

import {
    Controller,
    Get,
    Post,
    Patch,
    Delete,
    Body,
    Param,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { CalibrationService, CreateCalibrationDto, UpdateCalibrationDto } from './calibration.service';
import { CalibrationProfile } from './entities/calibration-profile.entity';
import { OrgId } from '../auth/decorators';

@ApiTags('Calibration')
@Controller('calibration')
export class CalibrationController {
    constructor(private readonly service: CalibrationService) { }

    @Post()
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Create calibration profile' })
    create(
        @OrgId() orgId: string,
        @Body() dto: CreateCalibrationDto,
    ): Promise<CalibrationProfile> {
        const org = orgId || '1';
        return this.service.create(org, dto);
    }

    @Get('patient/:patientId')
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Get all calibration profiles for a patient' })
    findByPatient(
        @OrgId() orgId: string,
        @Param('patientId') patientId: string,
    ): Promise<CalibrationProfile[]> {
        const org = orgId || '1';
        return this.service.findByPatient(org, patientId);
    }

    @Get('patient/:patientId/default')
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Get or create default calibration for a patient' })
    getDefault(
        @OrgId() orgId: string,
        @Param('patientId') patientId: string,
    ): Promise<CalibrationProfile> {
        const org = orgId || '1';
        return this.service.getOrCreateDefault(org, patientId);
    }

    @Get(':id')
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Get calibration profile by ID' })
    findOne(@Param('id') id: string): Promise<CalibrationProfile> {
        return this.service.findOne(id);
    }

    @Patch(':id')
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Update calibration profile' })
    update(
        @Param('id') id: string,
        @Body() dto: UpdateCalibrationDto,
    ): Promise<CalibrationProfile> {
        return this.service.update(id, dto);
    }

    @Delete(':id')
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Delete calibration profile' })
    remove(@Param('id') id: string): Promise<void> {
        return this.service.remove(id);
    }
}
