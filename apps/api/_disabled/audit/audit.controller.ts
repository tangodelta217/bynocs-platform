/**
 * BYNOCS Clone - Audit Controller
 * Admin-only audit log query endpoint
 */

import { Controller, Get, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';

import { AuditService, AuditQueryParams } from './audit.service';
import { Roles } from '../auth/decorators';

@ApiTags('Audit')
@ApiBearerAuth()
@Controller('audit')
export class AuditController {
    constructor(private readonly auditService: AuditService) { }

    @Get('events')
    @Roles('admin')
    @ApiOperation({ summary: 'Query audit events (admin only)' })
    async queryEvents(@Query() params: AuditQueryParams) {
        return this.auditService.query(params);
    }
}
