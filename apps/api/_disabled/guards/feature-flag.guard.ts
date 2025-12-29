/**
 * BYNOCS Clone - Feature Flag Guard
 * Guard for feature flag-based access control
 */

import { CanActivate, ExecutionContext, Injectable, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';

import { REQUIRE_FEATURE_KEY } from '../decorators/feature.decorator';
import type { RequestUser } from '../auth.types';
import { FeatureFlagService } from '../../config/feature-flag.service';

@Injectable()
export class FeatureFlagGuard implements CanActivate {
    constructor(
        private reflector: Reflector,
        private featureFlagService: FeatureFlagService,
    ) { }

    async canActivate(context: ExecutionContext): Promise<boolean> {
        const requiredFeature = this.reflector.getAllAndOverride<string>(
            REQUIRE_FEATURE_KEY,
            [context.getHandler(), context.getClass()],
        );

        // No feature required, allow access
        if (!requiredFeature) {
            return true;
        }

        const request = context.switchToHttp().getRequest();
        const user: RequestUser = request.user;

        if (!user) {
            throw new ForbiddenException('User not authenticated');
        }

        const isEnabled = await this.featureFlagService.isEnabled(requiredFeature, {
            orgId: user.orgId,
            userId: user.id,
        });

        if (!isEnabled) {
            throw new ForbiddenException(`Feature '${requiredFeature}' is not enabled`);
        }

        return true;
    }
}
