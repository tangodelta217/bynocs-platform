/**
 * BYNOCS Clone - Policies Guard (CASL)
 * Guard for policy-based access control using CASL
 */

import { CanActivate, ExecutionContext, Injectable, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';

import { CHECK_POLICIES_KEY } from '../decorators/policies.decorator';
import { CaslAbilityFactory } from '../casl-ability.factory';
import type { PolicyCheck, RequestUser } from '../auth.types';

@Injectable()
export class PoliciesGuard implements CanActivate {
    constructor(
        private reflector: Reflector,
        private caslAbilityFactory: CaslAbilityFactory,
    ) { }

    canActivate(context: ExecutionContext): boolean {
        const policyHandlers = this.reflector.getAllAndOverride<PolicyCheck[]>(
            CHECK_POLICIES_KEY,
            [context.getHandler(), context.getClass()],
        );

        // No policies required, allow access
        if (!policyHandlers || policyHandlers.length === 0) {
            return true;
        }

        const request = context.switchToHttp().getRequest();
        const user: RequestUser = request.user;

        if (!user) {
            throw new ForbiddenException('User not authenticated');
        }

        const ability = this.caslAbilityFactory.createForUser(user);

        const allPoliciesPass = policyHandlers.every((handler) => handler(ability));

        if (!allPoliciesPass) {
            throw new ForbiddenException('Access denied by policy');
        }

        return true;
    }
}
