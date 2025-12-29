/**
 * BYNOCS Clone - Auth Decorators (Simplified for Gate A)
 */

import { SetMetadata, createParamDecorator, ExecutionContext } from '@nestjs/common';

// Types inline for Gate A (avoid external deps)
export type UserRole = 'admin' | 'consultant' | 'therapist' | 'patient';

export interface RequestUser {
    id: string;
    orgId: string;
    role: UserRole;
    email: string;
}

// ============================================================
// @Public() - Mark route as public (no auth required)
// ============================================================
export const IS_PUBLIC_KEY = 'isPublic';
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);

// ============================================================
// @Roles() - Require specific roles
// ============================================================
export const ROLES_KEY = 'roles';
export const Roles = (...roles: UserRole[]) => SetMetadata(ROLES_KEY, roles);

// ============================================================
// @RequireFeature() - Require feature flag to be enabled
// ============================================================
export const REQUIRE_FEATURE_KEY = 'requireFeature';
export const RequireFeature = (feature: string) =>
    SetMetadata(REQUIRE_FEATURE_KEY, feature);

// ============================================================
// @CurrentUser() - Get current user from request
// ============================================================
export const CurrentUser = createParamDecorator(
    (data: keyof RequestUser | undefined, ctx: ExecutionContext): RequestUser | unknown => {
        const request = ctx.switchToHttp().getRequest();
        const user: RequestUser = request.user;
        return data ? user?.[data] : user;
    },
);

// ============================================================
// @OrgId() - Get organization ID from current user
// ============================================================
export const OrgId = createParamDecorator(
    (_data: unknown, ctx: ExecutionContext): string => {
        const request = ctx.switchToHttp().getRequest();
        return request.user?.orgId;
    },
);
