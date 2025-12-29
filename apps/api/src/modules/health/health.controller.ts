/**
 * BYNOCS Clone - Health Controller
 * Public endpoints for k8s probes
 */

import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { Public } from '../auth/decorators';

@ApiTags('Health')
@Controller('health')
export class HealthController {
    @Public()
    @Get()
    @ApiOperation({ summary: 'Health check' })
    check() {
        return {
            status: 'ok',
            timestamp: new Date().toISOString(),
            service: 'bynocs-api',
        };
    }

    @Public()
    @Get('live')
    @ApiOperation({ summary: 'Liveness probe' })
    liveness() {
        return { status: 'ok' };
    }

    @Public()
    @Get('ready')
    @ApiOperation({ summary: 'Readiness probe' })
    readiness() {
        return { status: 'ok' };
    }
}
