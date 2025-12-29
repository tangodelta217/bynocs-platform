/**
 * BYNOCS Clone - Questionnaire Module
 */

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { QuestionnaireResponse } from './entities/questionnaire-response.entity';
import { QuestionnaireService } from './questionnaire.service';
import { QuestionnaireController } from './questionnaire.controller';

@Module({
    imports: [TypeOrmModule.forFeature([QuestionnaireResponse])],
    controllers: [QuestionnaireController],
    providers: [QuestionnaireService],
    exports: [QuestionnaireService],
})
export class QuestionnaireModule { }
