/**
 * BYNOCS Clone - Therapy Controller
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

import { TherapyService, StartTherapyDto, CompleteTherapyDto } from './therapy.service';
import { CurrentUser, OrgId } from '../auth/decorators';
import type { RequestUser } from '../auth/auth.types';

@ApiTags('Therapy')
@ApiBearerAuth()
@Controller('therapy')
export class TherapyController {
    constructor(private readonly therapyService: TherapyService) { }

    @Get('games')
    @ApiOperation({ summary: 'Get available therapy games' })
    async getGames() {
        return this.therapyService.getAvailableGames();
    }

    @Post('sessions')
    @HttpCode(HttpStatus.CREATED)
    @ApiOperation({ summary: 'Start a new therapy session' })
    async startSession(
        @OrgId() orgId: string,
        @CurrentUser() user: RequestUser,
        @Body() dto: StartTherapyDto,
    ) {
        return this.therapyService.startSession(orgId, user.id, dto);
    }

    @Get('sessions/:id')
    @ApiOperation({ summary: 'Get therapy session by ID' })
    async getSession(
        @Param('id') id: string,
        @OrgId() orgId: string,
    ) {
        return this.therapyService.getSession(id, orgId);
    }

    @Put('sessions/:id/pause')
    @ApiOperation({ summary: 'Pause therapy session' })
    async pauseSession(
        @Param('id') id: string,
        @OrgId() orgId: string,
    ) {
        return this.therapyService.pauseSession(id, orgId);
    }

    @Put('sessions/:id/resume')
    @ApiOperation({ summary: 'Resume therapy session' })
    async resumeSession(
        @Param('id') id: string,
        @OrgId() orgId: string,
    ) {
        return this.therapyService.resumeSession(id, orgId);
    }

    @Put('sessions/:id/complete')
    @ApiOperation({ summary: 'Complete therapy session with results' })
    async completeSession(
        @Param('id') id: string,
        @OrgId() orgId: string,
        @Body() dto: CompleteTherapyDto,
    ) {
        return this.therapyService.completeSession(id, orgId, dto);
    }

    @Delete('sessions/:id')
    @HttpCode(HttpStatus.NO_CONTENT)
    @ApiOperation({ summary: 'Cancel therapy session' })
    async cancelSession(
        @Param('id') id: string,
        @OrgId() orgId: string,
    ) {
        return this.therapyService.cancelSession(id, orgId);
    }

    @Get('patients/:patientId/sessions')
    @ApiOperation({ summary: 'Get therapy sessions for a patient' })
    async getPatientSessions(
        @Param('patientId') patientId: string,
        @OrgId() orgId: string,
    ) {
        return this.therapyService.getSessionsByPatient(patientId, orgId);
    }

    @Get('patients/:patientId/progress')
    @ApiOperation({ summary: 'Get therapy progress for a patient' })
    async getPatientProgress(
        @Param('patientId') patientId: string,
        @OrgId() orgId: string,
    ) {
        return this.therapyService.getPatientProgress(patientId, orgId);
    }
}
