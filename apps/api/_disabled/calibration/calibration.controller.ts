/**
 * BYNOCS Clone - Calibration Controller
 */

import {
    Controller,
    Get,
    Post,
    Put,
    Delete,
    Body,
    Param,
    Query,
    HttpCode,
    HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';

import { CalibrationService, CreateCalibrationProfileDto } from './calibration.service';
import { CurrentUser, OrgId } from '../auth/decorators';
import type { RequestUser } from '../auth/auth.types';

@ApiTags('Calibration')
@ApiBearerAuth()
@Controller('calibration/profiles')
export class CalibrationController {
    constructor(private readonly calibrationService: CalibrationService) { }

    @Get()
    @ApiOperation({ summary: 'Get calibration profiles' })
    async getProfiles(
        @OrgId() orgId: string,
        @CurrentUser() user: RequestUser,
        @Query('patientId') patientId?: string,
    ) {
        return this.calibrationService.findAll(orgId, user.id, patientId);
    }

    @Get(':id')
    @ApiOperation({ summary: 'Get calibration profile by ID' })
    async getProfile(
        @Param('id') id: string,
        @OrgId() orgId: string,
    ) {
        return this.calibrationService.findOne(id, orgId);
    }

    @Post()
    @HttpCode(HttpStatus.CREATED)
    @ApiOperation({ summary: 'Create calibration profile' })
    async createProfile(
        @OrgId() orgId: string,
        @CurrentUser() user: RequestUser,
        @Body() dto: CreateCalibrationProfileDto,
    ) {
        return this.calibrationService.create(orgId, user.id, dto);
    }

    @Put(':id')
    @ApiOperation({ summary: 'Update calibration profile' })
    async updateProfile(
        @Param('id') id: string,
        @OrgId() orgId: string,
        @CurrentUser() user: RequestUser,
        @Body() dto: CreateCalibrationProfileDto,
    ) {
        return this.calibrationService.update(id, orgId, user.id, dto);
    }

    @Delete(':id')
    @HttpCode(HttpStatus.NO_CONTENT)
    @ApiOperation({ summary: 'Delete calibration profile' })
    async deleteProfile(
        @Param('id') id: string,
        @OrgId() orgId: string,
    ) {
        return this.calibrationService.delete(id, orgId);
    }
}
