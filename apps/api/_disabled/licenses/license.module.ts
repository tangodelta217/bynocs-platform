/**
 * BYNOCS Clone - License Module
 */

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { LicenseWallet } from './entities/license-wallet.entity';
import { LicenseTransaction } from './entities/license-transaction.entity';
import { LicenseService } from './license.service';
import { LicenseController } from './license.controller';

@Module({
    imports: [
        TypeOrmModule.forFeature([LicenseWallet, LicenseTransaction]),
    ],
    controllers: [LicenseController],
    providers: [LicenseService],
    exports: [LicenseService],
})
export class LicenseModule { }
