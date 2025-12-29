/**
 * BYNOCS Clone - License Service Tests
 * Tests for atomic license operations and concurrency
 */

import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { DataSource, Repository, QueryRunner } from 'typeorm';

import { LicenseService, DIAGNOSTIC_LICENSE_COSTS } from './license.service';
import { LicenseWallet } from './entities/license-wallet.entity';
import { LicenseTransaction } from './entities/license-transaction.entity';

describe('LicenseService', () => {
    let service: LicenseService;
    let walletRepository: jest.Mocked<Repository<LicenseWallet>>;
    let transactionRepository: jest.Mocked<Repository<LicenseTransaction>>;
    let dataSource: jest.Mocked<DataSource>;
    let queryRunner: jest.Mocked<QueryRunner>;

    const mockWallet: LicenseWallet = {
        id: 'wallet-123',
        orgId: 'org-123',
        balance: 10,
        reserved: 2,
        version: 1,
        createdAt: new Date(),
        updatedAt: new Date(),
        organization: null as any,
        transactions: [],
        get available() { return this.balance - this.reserved; },
        canConsume: jest.fn(),
        canReserve: jest.fn(),
    };

    beforeEach(async () => {
        queryRunner = {
            connect: jest.fn(),
            startTransaction: jest.fn(),
            commitTransaction: jest.fn(),
            rollbackTransaction: jest.fn(),
            release: jest.fn(),
            manager: {
                findOne: jest.fn(),
                save: jest.fn(),
                create: jest.fn(),
            },
        } as any;

        dataSource = {
            createQueryRunner: jest.fn().mockReturnValue(queryRunner),
        } as any;

        walletRepository = {
            findOne: jest.fn(),
            create: jest.fn(),
            save: jest.fn(),
        } as any;

        transactionRepository = {
            findAndCount: jest.fn(),
        } as any;

        const module: TestingModule = await Test.createTestingModule({
            providers: [
                LicenseService,
                { provide: getRepositoryToken(LicenseWallet), useValue: walletRepository },
                { provide: getRepositoryToken(LicenseTransaction), useValue: transactionRepository },
                { provide: DataSource, useValue: dataSource },
            ],
        }).compile();

        service = module.get<LicenseService>(LicenseService);
    });

    describe('getBalance', () => {
        it('should return balance for organization', async () => {
            walletRepository.findOne.mockResolvedValue(mockWallet);

            const result = await service.getBalance('org-123');

            expect(result).toEqual({
                balance: 10,
                reserved: 2,
                available: 8,
            });
        });

        it('should throw NotFoundException if wallet not found', async () => {
            walletRepository.findOne.mockResolvedValue(null);

            await expect(service.getBalance('unknown-org')).rejects.toThrow(
                'License wallet not found',
            );
        });
    });

    describe('reserveLicenses', () => {
        it('should reserve licenses successfully', async () => {
            const wallet = { ...mockWallet, canReserve: () => true };
            queryRunner.manager.findOne.mockResolvedValue(wallet);
            queryRunner.manager.save.mockResolvedValue(wallet);
            queryRunner.manager.create.mockReturnValue({
                id: 'tx-123',
                balanceAfter: 10,
                reservedAfter: 4,
            });

            const result = await service.reserveLicenses(
                'org-123',
                2,
                'BYNOCS Lite',
                'user-123',
                'run-123',
            );

            expect(result.success).toBe(true);
            expect(queryRunner.commitTransaction).toHaveBeenCalled();
        });

        it('should throw ConflictException if insufficient balance', async () => {
            const wallet = { ...mockWallet, canReserve: () => false, available: 0 };
            queryRunner.manager.findOne.mockResolvedValue(wallet);

            await expect(
                service.reserveLicenses('org-123', 2, 'Test', 'user-123', 'run-123'),
            ).rejects.toThrow('Insufficient licenses');
            expect(queryRunner.rollbackTransaction).toHaveBeenCalled();
        });
    });

    describe('consumeReservedLicenses', () => {
        it('should consume reserved licenses', async () => {
            const wallet = { ...mockWallet, reserved: 2 };
            queryRunner.manager.findOne.mockResolvedValue(wallet);
            queryRunner.manager.save.mockResolvedValue({ ...wallet, balance: 8, reserved: 0 });
            queryRunner.manager.create.mockReturnValue({
                id: 'tx-123',
                balanceAfter: 8,
                reservedAfter: 0,
            });

            const result = await service.consumeReservedLicenses(
                'org-123',
                2,
                'BYNOCS Lite completed',
                'user-123',
                'run-123',
            );

            expect(result.success).toBe(true);
            expect(result.balanceAfter).toBe(8);
        });
    });

    describe('releaseReservedLicenses', () => {
        it('should release reserved licenses', async () => {
            const wallet = { ...mockWallet, reserved: 2 };
            queryRunner.manager.findOne.mockResolvedValue(wallet);
            queryRunner.manager.save.mockResolvedValue({ ...wallet, reserved: 0 });
            queryRunner.manager.create.mockReturnValue({
                id: 'tx-123',
                balanceAfter: 10,
                reservedAfter: 0,
            });

            const result = await service.releaseReservedLicenses(
                'org-123',
                2,
                'Run cancelled',
                'user-123',
                'run-123',
            );

            expect(result.success).toBe(true);
            expect(result.reservedAfter).toBe(0);
        });
    });

    describe('concurrency safety', () => {
        it('should use pessimistic locking', async () => {
            const wallet = { ...mockWallet, canConsume: () => true };
            queryRunner.manager.findOne.mockResolvedValue(wallet);
            queryRunner.manager.save.mockResolvedValue(wallet);
            queryRunner.manager.create.mockReturnValue({
                id: 'tx-123',
                balanceAfter: 9,
                reservedAfter: 2,
            });

            await service.consumeLicenses('org-123', 1, 'Test', 'user-123', 'run-123');

            expect(queryRunner.manager.findOne).toHaveBeenCalledWith(
                LicenseWallet,
                expect.objectContaining({
                    lock: { mode: 'pessimistic_write' },
                }),
            );
        });

        it('should use SERIALIZABLE transaction isolation', async () => {
            const wallet = { ...mockWallet, canConsume: () => true };
            queryRunner.manager.findOne.mockResolvedValue(wallet);
            queryRunner.manager.save.mockResolvedValue(wallet);
            queryRunner.manager.create.mockReturnValue({
                id: 'tx-123',
                balanceAfter: 9,
                reservedAfter: 2,
            });

            await service.consumeLicenses('org-123', 1, 'Test', 'user-123', 'run-123');

            expect(queryRunner.startTransaction).toHaveBeenCalledWith('SERIALIZABLE');
        });
    });

    describe('DIAGNOSTIC_LICENSE_COSTS', () => {
        it('should have correct costs for packages', () => {
            expect(DIAGNOSTIC_LICENSE_COSTS.lite).toBe(1);
            expect(DIAGNOSTIC_LICENSE_COSTS.comprehensive).toBe(2);
        });
    });
});
