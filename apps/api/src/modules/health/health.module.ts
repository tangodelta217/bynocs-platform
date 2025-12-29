/**
 * BYNOCS Clone - Health Module (Simplified for Gate A)
 */

import { Module } from '@nestjs/common';

import { HealthController } from './health.controller';

@Module({
    controllers: [HealthController],
})
export class HealthModule { }
