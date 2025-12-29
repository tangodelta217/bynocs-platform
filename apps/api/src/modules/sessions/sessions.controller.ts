/**
 * BYNOCS Clone - Sessions Controller
 */

import {
    Controller,
    Get,
    Post,
    Body,
    Param,
    Headers,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { SessionsService, CreateSessionDto, SubmitResultsDto } from './sessions.service';
import { OrgId, Public } from '../auth/decorators';

@ApiTags('Sessions')
@Controller('sessions')
export class SessionsController {
    constructor(private readonly sessionsService: SessionsService) { }

    @Post()
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Create a new session' })
    create(@OrgId() orgId: string, @Body() dto: CreateSessionDto) {
        const org = orgId || '1';
        return this.sessionsService.create(org, dto);
    }

    @Get(':id')
    @Public()
    @ApiOperation({ summary: 'Get session by ID (for Player)' })
    findOne(@Param('id') id: string) {
        return this.sessionsService.findOne(id);
    }

    @Post(':id/start')
    @Public()
    @ApiOperation({ summary: 'Mark session as running' })
    start(@Param('id') id: string) {
        return this.sessionsService.start(id);
    }

    @Post(':id/results')
    @Public()
    @ApiOperation({ summary: 'Submit session results (idempotent)' })
    submitResults(
        @Param('id') id: string,
        @Body() dto: SubmitResultsDto,
    ) {
        return this.sessionsService.submitResults(id, dto);
    }

    @Post(':id/fail')
    @Public()
    @ApiOperation({ summary: 'Mark session as failed' })
    fail(@Param('id') id: string, @Body() body: { reason: string }) {
        return this.sessionsService.fail(id, body.reason);
    }

    @Get('patient/:patientId')
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Get sessions for a patient' })
    findByPatient(@OrgId() orgId: string, @Param('patientId') patientId: string) {
        const org = orgId || '1';
        return this.sessionsService.findByPatient(org, patientId);
    }
}
