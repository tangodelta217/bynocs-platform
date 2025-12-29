/**
 * BYNOCS Clone - License Wallet Entity
 * Per-organization license balance with optimistic locking
 */

import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    OneToOne,
    OneToMany,
    JoinColumn,
    CreateDateColumn,
    UpdateDateColumn,
    VersionColumn,
} from 'typeorm';

import { Organization } from '../organization/organization.entity';
import { LicenseTransaction } from './license-transaction.entity';

@Entity('license_wallets')
export class LicenseWallet {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({ type: 'uuid', unique: true })
    orgId: string;

    @OneToOne(() => Organization)
    @JoinColumn({ name: 'orgId' })
    organization: Organization;

    /**
     * Current available balance.
     * This is the number of licenses that can be consumed.
     */
    @Column({ type: 'int', default: 0 })
    balance: number;

    /**
     * Reserved licenses (for in-progress diagnostic runs).
     * These are deducted from available but not yet consumed.
     */
    @Column({ type: 'int', default: 0 })
    reserved: number;

    /**
     * Version for optimistic locking.
     * Prevents race conditions during concurrent updates.
     */
    @VersionColumn()
    version: number;

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;

    @OneToMany(() => LicenseTransaction, (tx) => tx.wallet)
    transactions: LicenseTransaction[];

    /**
     * Available licenses = balance - reserved
     */
    get available(): number {
        return this.balance - this.reserved;
    }

    /**
     * Check if there's enough available balance for a consumption
     */
    canConsume(amount: number): boolean {
        return this.available >= amount;
    }

    /**
     * Check if there's enough balance to reserve
     */
    canReserve(amount: number): boolean {
        return this.available >= amount;
    }
}
