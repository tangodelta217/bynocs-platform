/**
 * BYNOCS Clone - Questionnaire Controller
 */

import {
    Controller,
    Get,
    Post,
    Body,
    Param,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { QuestionnaireService, SubmitQuestionnaireDto } from './questionnaire.service';
import { QuestionnaireResponse } from './entities/questionnaire-response.entity';
import { OrgId, Public } from '../auth/decorators';

@ApiTags('Questionnaire')
@Controller('questionnaire')
export class QuestionnaireController {
    constructor(private readonly questionnaireService: QuestionnaireService) { }

    @Get('templates')
    @Public()
    @ApiOperation({ summary: 'List available questionnaires' })
    listTemplates(): { id: string; title: string; questionCount: number }[] {
        return this.questionnaireService.listQuestionnaires();
    }

    @Get('templates/:id')
    @Public()
    @ApiOperation({ summary: 'Get questionnaire template' })
    getTemplate(@Param('id') id: string): object {
        return this.questionnaireService.getQuestionnaire(id);
    }

    @Post('submit')
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Submit questionnaire responses' })
    submit(@OrgId() orgId: string, @Body() dto: SubmitQuestionnaireDto): Promise<QuestionnaireResponse> {
        const org = orgId || '1';
        return this.questionnaireService.submit(org, dto);
    }

    @Get('responses/:id')
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Get questionnaire response by ID' })
    findOne(@Param('id') id: string): Promise<QuestionnaireResponse> {
        return this.questionnaireService.findOne(id);
    }

    @Get('patient/:patientId')
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Get questionnaire responses for a patient' })
    findByPatient(@OrgId() orgId: string, @Param('patientId') patientId: string): Promise<QuestionnaireResponse[]> {
        const org = orgId || '1';
        return this.questionnaireService.findByPatient(org, patientId);
    }
}
