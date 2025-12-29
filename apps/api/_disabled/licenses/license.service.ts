/**
 * BYNOCS Clone - License Service
 * Atomic license operations with transaction safety
 */

import {
    Injectable,
    BadRequestException,
    ConflictException,
    NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource, QueryRunner } from 'typeorm';

import { LicenseWallet } from './entities/license-wallet.entity';
import { LicenseTransaction, LicenseTransactionType } from './entities/license-transaction.entity';

export interface LicenseOperationResult {
    success: boolean;
    transactionId: string;
    balanceAfter: number;
    reservedAfter: number;
}

export interface LicenseBalanceDto {
    balance: number;
    reserved: number;
    available: number;
}

// License costs for diagnostic packages
export const DIAGNOSTIC_LICENSE_COSTS: Record<string, number> = {
    lite: 1,
    comprehensive: 2,
};

@Injectable()
export class LicenseService {
    constructor(
        @InjectRepository(LicenseWallet)
        private walletRepository: Repository<LicenseWallet>,
        @InjectRepository(LicenseTransaction)
        private transactionRepository: Repository<LicenseTransaction>,
        private dataSource: DataSource,
    ) { }

    /**
     * Get wallet for an organization
     */
    async getWalletByOrgId(orgId: string): Promise<LicenseWallet> {
        const wallet = await this.walletRepository.findOne({ where: { orgId } });
        if (!wallet) {
            throw new NotFoundException(`License wallet not found for organization ${orgId}`);
        }
        return wallet;
    }

    /**
     * Get balance for header display
     */
    async getBalance(orgId: string): Promise<LicenseBalanceDto> {
        const wallet = await this.getWalletByOrgId(orgId);
        return {
            balance: wallet.balance,
            reserved: wallet.reserved,
            available: wallet.available,
        };
    }

    /**
     * Add licenses to wallet (credit)
     * Used for purchases, grants, admin additions
     */
    async addLicenses(
        orgId: string,
        amount: number,
        reason: string,
        actorUserId: string,
        correlationId?: string,
    ): Promise<LicenseOperationResult> {
        if (amount <= 0) {
            throw new BadRequestException('Amount must be positive');
        }

        return this.executeAtomicOperation(orgId, actorUserId, async (queryRunner, wallet) => {
            wallet.balance += amount;

            const transaction = await this.createTransaction(
                queryRunner,
                wallet,
                'credit',
                amount,
                reason,
                actorUserId,
                correlationId,
            );

            await queryRunner.manager.save(wallet);

            return transaction;
        });
    }

    /**
     * Reserve licenses for a diagnostic run (before starting)
     * This prevents double-spending during concurrent requests
     */
    async reserveLicenses(
        orgId: string,
        amount: number,
        reason: string,
        actorUserId: string,
        correlationId: string,
    ): Promise<LicenseOperationResult> {
        if (amount <= 0) {
            throw new BadRequestException('Amount must be positive');
        }

        return this.executeAtomicOperation(orgId, actorUserId, async (queryRunner, wallet) => {
            if (!wallet.canReserve(amount)) {
                throw new ConflictException(
                    `Insufficient licenses. Available: ${wallet.available}, Required: ${amount}`,
                );
            }

            wallet.reserved += amount;

            const transaction = await this.createTransaction(
                queryRunner,
                wallet,
                'reserve',
                amount,
                reason,
                actorUserId,
                correlationId,
            );

            await queryRunner.manager.save(wallet);

            return transaction;
        });
    }

    /**
     * Consume reserved licenses (when diagnostic run completes)
     * Converts reserved licenses to consumed (reduces both balance and reserved)
     */
    async consumeReservedLicenses(
        orgId: string,
        amount: number,
        reason: string,
        actorUserId: string,
        correlationId: string,
    ): Promise<LicenseOperationResult> {
        if (amount <= 0) {
            throw new BadRequestException('Amount must be positive');
        }

        return this.executeAtomicOperation(orgId, actorUserId, async (queryRunner, wallet) => {
            if (wallet.reserved < amount) {
                throw new ConflictException(
                    `Insufficient reserved licenses. Reserved: ${wallet.reserved}, Required: ${amount}`,
                );
            }

            wallet.balance -= amount;
            wallet.reserved -= amount;

            const transaction = await this.createTransaction(
                queryRunner,
                wallet,
                'debit',
                amount,
                reason,
                actorUserId,
                correlationId,
            );

            await queryRunner.manager.save(wallet);

            return transaction;
        });
    }

    /**
     * Release reserved licenses (when diagnostic run is cancelled)
     * Returns reserved licenses back to available
     */
    async releaseReservedLicenses(
        orgId: string,
        amount: number,
        reason: string,
        actorUserId: string,
        correlationId: string,
    ): Promise<LicenseOperationResult> {
        if (amount <= 0) {
            throw new BadRequestException('Amount must be positive');
        }

        return this.executeAtomicOperation(orgId, actorUserId, async (queryRunner, wallet) => {
            if (wallet.reserved < amount) {
                throw new ConflictException(
                    `Cannot release more than reserved. Reserved: ${wallet.reserved}, Requested: ${amount}`,
                );
            }

            wallet.reserved -= amount;

            const transaction = await this.createTransaction(
                queryRunner,
                wallet,
                'release',
                amount,
                reason,
                actorUserId,
                correlationId,
            );

            await queryRunner.manager.save(wallet);

            return transaction;
        });
    }

    /**
     * Refund licenses (admin operation)
     * Adds licenses back to balance
     */
    async refundLicenses(
        orgId: string,
        amount: number,
        reason: string,
        actorUserId: string,
        correlationId?: string,
    ): Promise<LicenseOperationResult> {
        if (amount <= 0) {
            throw new BadRequestException('Amount must be positive');
        }

        return this.executeAtomicOperation(orgId, actorUserId, async (queryRunner, wallet) => {
            wallet.balance += amount;

            const transaction = await this.createTransaction(
                queryRunner,
                wallet,
                'refund',
                amount,
                reason,
                actorUserId,
                correlationId,
            );

            await queryRunner.manager.save(wallet);

            return transaction;
        });
    }

    /**
     * Direct consumption without reservation (for simple flows)
     * Use reserveLicenses + consumeReservedLicenses for diagnostic runs
     */
    async consumeLicenses(
        orgId: string,
        amount: number,
        reason: string,
        actorUserId: string,
        correlationId: string,
    ): Promise<LicenseOperationResult> {
        if (amount <= 0) {
            throw new BadRequestException('Amount must be positive');
        }

        return this.executeAtomicOperation(orgId, actorUserId, async (queryRunner, wallet) => {
            if (!wallet.canConsume(amount)) {
                throw new ConflictException(
                    `Insufficient licenses. Available: ${wallet.available}, Required: ${amount}`,
                );
            }

            wallet.balance -= amount;

            const transaction = await this.createTransaction(
                queryRunner,
                wallet,
                'debit',
                amount,
                reason,
                actorUserId,
                correlationId,
            );

            await queryRunner.manager.save(wallet);

            return transaction;
        });
    }

    /**
     * Get transaction history for an organization
     */
    async getTransactions(
        orgId: string,
        page = 1,
        limit = 20,
    ): Promise<{ data: LicenseTransaction[]; total: number }> {
        const wallet = await this.getWalletByOrgId(orgId);

        const [data, total] = await this.transactionRepository.findAndCount({
            where: { walletId: wallet.id },
            relations: ['actor'],
            order: { createdAt: 'DESC' },
            skip: (page - 1) * limit,
            take: limit,
        });

        return { data, total };
    }

    /**
     * Create a new wallet for an organization (called on org creation)
     */
    async createWallet(orgId: string, initialBalance = 0): Promise<LicenseWallet> {
        const wallet = this.walletRepository.create({
            orgId,
            balance: initialBalance,
            reserved: 0,
        });
        return this.walletRepository.save(wallet);
    }

    /**
     * Execute an atomic operation with optimistic locking and retry
     */
    private async executeAtomicOperation(
        orgId: string,
        actorUserId: string,
        operation: (queryRunner: QueryRunner, wallet: LicenseWallet) => Promise<LicenseTransaction>,
        maxRetries = 3,
    ): Promise<LicenseOperationResult> {
        let lastError: Error | null = null;

        for (let attempt = 0; attempt < maxRetries; attempt++) {
            const queryRunner = this.dataSource.createQueryRunner();
            await queryRunner.connect();
            await queryRunner.startTransaction('SERIALIZABLE');

            try {
                // Lock wallet row with FOR UPDATE
                const wallet = await queryRunner.manager.findOne(LicenseWallet, {
                    where: { orgId },
                    lock: { mode: 'pessimistic_write' },
                });

                if (!wallet) {
                    throw new NotFoundException(`Wallet not found for org ${orgId}`);
                }

                const transaction = await operation(queryRunner, wallet);

                await queryRunner.commitTransaction();

                return {
                    success: true,
                    transactionId: transaction.id,
                    balanceAfter: transaction.balanceAfter,
                    reservedAfter: transaction.reservedAfter,
                };
            } catch (error) {
                await queryRunner.rollbackTransaction();
                lastError = error as Error;

                // Only retry on optimistic lock failures
                if (
                    error instanceof Error &&
                    (error.message.includes('could not serialize') ||
                        error.message.includes('deadlock') ||
                        error.message.includes('OptimisticLock'))
                ) {
                    // Wait before retry with exponential backoff
                    await new Promise((resolve) => setTimeout(resolve, 100 * Math.pow(2, attempt)));
                    continue;
                }

                throw error;
            } finally {
                await queryRunner.release();
            }
        }

        throw new ConflictException(
            `Failed to complete license operation after ${maxRetries} attempts: ${lastError?.message}`,
        );
    }

    /**
     * Create a transaction record
     */
    private async createTransaction(
        queryRunner: QueryRunner,
        wallet: LicenseWallet,
        type: LicenseTransactionType,
        amount: number,
        reason: string,
        actorUserId: string,
        correlationId?: string,
    ): Promise<LicenseTransaction> {
        const transaction = queryRunner.manager.create(LicenseTransaction, {
            walletId: wallet.id,
            type,
            amount,
            reason,
            actorUserId,
            correlationId: correlationId || null,
            balanceAfter: wallet.balance,
            reservedAfter: wallet.reserved,
        });

        return queryRunner.manager.save(transaction);
    }
}
