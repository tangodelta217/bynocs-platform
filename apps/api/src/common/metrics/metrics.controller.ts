/**
 * BYNOCS Clone - Metrics Controller
 */

import { Controller, Get, Res } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiExcludeEndpoint } from '@nestjs/swagger';
import { Response } from 'express';

import { MetricsService } from './metrics.service';

@ApiTags('Metrics')
@Controller('metrics')
export class MetricsController {
    constructor(private readonly metricsService: MetricsService) { }

    @Get()
    @ApiExcludeEndpoint() // Don't show in Swagger
    @ApiOperation({ summary: 'Get Prometheus metrics' })
    async getMetrics(@Res() res: Response) {
        const metrics = await this.metricsService.getMetrics();
        res.set('Content-Type', this.metricsService.getContentType());
        res.send(metrics);
    }
}
