/**
 * BYNOCS Clone - License Transaction Entity
 * Immutable audit log of all license operations
 */

import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    ManyToOne,
    JoinColumn,
    CreateDateColumn,
    Index,
} from 'typeorm';

import { LicenseWallet } from './license-wallet.entity';
import { User } from '../../users/entities/user.entity';

export type LicenseTransactionType =
    | 'credit'    // Licenses added (purchase, grant)
    | 'debit'     // Licenses consumed (diagnostic run)
    | 'reserve'   // Licenses reserved (run started)
    | 'release'   // Reserved licenses released (run cancelled)
    | 'refund';   // Licenses refunded (error, support)

@Entity('license_transactions')
@Index(['walletId', 'createdAt'])
@Index(['correlationId'])
export class LicenseTransaction {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({ type: 'uuid' })
    walletId: string;

    @ManyToOne(() => LicenseWallet, (wallet) => wallet.transactions)
    @JoinColumn({ name: 'walletId' })
    wallet: LicenseWallet;

    /**
     * Transaction type
     */
    @Column({ type: 'varchar', length: 20 })
    type: LicenseTransactionType;

    /**
     * Number of licenses affected.
     * Always positive - the type indicates direction.
     */
    @Column({ type: 'int' })
    amount: number;

    /**
     * Human-readable reason for the transaction.
     * E.g., "BYNOCS Lite diagnostic run", "Purchase order #123"
     */
    @Column({ type: 'varchar', length: 500 })
    reason: string;

    /**
     * Correlation ID linking this transaction to a business entity.
     * For diagnostic runs: runId
     * For therapy sessions: sessionId
     * For purchases: orderId
     */
    @Column({ type: 'uuid', nullable: true })
    correlationId: string | null;

    /**
     * User who initiated this transaction
     */
    @Column({ type: 'uuid' })
    actorUserId: string;

    @ManyToOne(() => User)
    @JoinColumn({ name: 'actorUserId' })
    actor: User;

    /**
     * Balance after this transaction (for audit trail)
     */
    @Column({ type: 'int' })
    balanceAfter: number;

    /**
     * Reserved after this transaction (for audit trail)
     */
    @Column({ type: 'int' })
    reservedAfter: number;

    @CreateDateColumn()
    createdAt: Date;
}
