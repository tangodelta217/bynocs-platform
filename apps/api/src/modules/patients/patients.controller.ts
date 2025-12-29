/**
 * BYNOCS Clone - Patients Controller
 */

import {
    Controller,
    Get,
    Post,
    Put,
    Delete,
    Body,
    Param,
    UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { PatientsService, CreatePatientDto, UpdatePatientDto } from './patients.service';
import { OrgId } from '../auth/decorators';

@ApiTags('Patients')
@ApiBearerAuth()
@Controller('patients')
export class PatientsController {
    constructor(private readonly patientsService: PatientsService) { }

    @Post()
    @ApiOperation({ summary: 'Create a new patient' })
    create(@OrgId() orgId: string, @Body() dto: CreatePatientDto) {
        // For Gate B, use default orgId if not authenticated
        const org = orgId || '1';
        return this.patientsService.create(org, dto);
    }

    @Get()
    @ApiOperation({ summary: 'Get all patients' })
    findAll(@OrgId() orgId: string) {
        const org = orgId || '1';
        return this.patientsService.findAll(org);
    }

    @Get(':id')
    @ApiOperation({ summary: 'Get patient by ID' })
    findOne(@OrgId() orgId: string, @Param('id') id: string) {
        const org = orgId || '1';
        return this.patientsService.findOne(org, id);
    }

    @Put(':id')
    @ApiOperation({ summary: 'Update patient' })
    update(
        @OrgId() orgId: string,
        @Param('id') id: string,
        @Body() dto: UpdatePatientDto,
    ) {
        const org = orgId || '1';
        return this.patientsService.update(org, id, dto);
    }

    @Delete(':id')
    @ApiOperation({ summary: 'Delete patient (soft delete)' })
    remove(@OrgId() orgId: string, @Param('id') id: string) {
        const org = orgId || '1';
        return this.patientsService.remove(org, id);
    }
}
