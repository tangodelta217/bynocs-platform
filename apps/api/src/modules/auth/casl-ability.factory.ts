/**
 * BYNOCS Clone - CASL Ability Factory (Simplified for Gate A)
 */

import { Injectable } from '@nestjs/common';
import { Ability, AbilityBuilder, AbilityClass } from '@casl/ability';

export type Action = 'manage' | 'create' | 'read' | 'update' | 'delete';
export type Subject = 'Patient' | 'DiagnosticRun' | 'TherapySession' | 'Report' | 'all';

export type AppAbility = Ability<[Action, Subject]>;

export interface AbilityUser {
    id: string;
    role: string;
    orgId: string;
}

@Injectable()
export class CaslAbilityFactory {
    createForUser(user: AbilityUser): AppAbility {
        const { can, cannot, build } = new AbilityBuilder<AppAbility>(
            Ability as AbilityClass<AppAbility>,
        );

        switch (user.role) {
            case 'admin':
                can('manage', 'all');
                break;
            case 'consultant':
                can('manage', 'Patient');
                can('manage', 'DiagnosticRun');
                can('manage', 'TherapySession');
                can('read', 'Report');
                break;
            case 'therapist':
                can('read', 'Patient');
                can('manage', 'TherapySession');
                break;
            default:
                cannot('manage', 'all');
        }

        return build();
    }
}
