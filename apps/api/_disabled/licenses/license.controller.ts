/**
 * BYNOCS Clone - License Controller
 * REST endpoints for license management
 */

import {
    Controller,
    Get,
    Post,
    Body,
    Query,
    HttpCode,
    HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse } from '@nestjs/swagger';

import { LicenseService, LicenseBalanceDto } from './license.service';
import { CurrentUser, OrgId, Roles } from '../auth/decorators';
import type { RequestUser } from '../auth/auth.types';

class AddLicensesDto {
    amount: number;
    reason: string;
}

class PaginationQueryDto {
    page?: number = 1;
    limit?: number = 20;
}

@ApiTags('Licenses')
@ApiBearerAuth()
@Controller('licenses')
export class LicenseController {
    constructor(private readonly licenseService: LicenseService) { }

    @Get('balance')
    @ApiOperation({ summary: 'Get organization license balance' })
    @ApiResponse({ status: 200, description: 'License balance' })
    async getBalance(@OrgId() orgId: string): Promise<LicenseBalanceDto> {
        return this.licenseService.getBalance(orgId);
    }

    @Get('transactions')
    @ApiOperation({ summary: 'Get license transaction history' })
    @ApiResponse({ status: 200, description: 'Transaction list' })
    async getTransactions(
        @OrgId() orgId: string,
        @Query() query: PaginationQueryDto,
    ) {
        const { data, total } = await this.licenseService.getTransactions(
            orgId,
            query.page,
            query.limit,
        );

        return {
            data,
            meta: {
                total,
                page: query.page,
                limit: query.limit,
                totalPages: Math.ceil(total / query.limit!),
            },
        };
    }

    @Post('transactions')
    @Roles('admin')
    @HttpCode(HttpStatus.CREATED)
    @ApiOperation({ summary: 'Add licenses (admin only)' })
    @ApiResponse({ status: 201, description: 'Licenses added' })
    @ApiResponse({ status: 403, description: 'Insufficient permissions' })
    async addLicenses(
        @OrgId() orgId: string,
        @CurrentUser() user: RequestUser,
        @Body() body: AddLicensesDto,
    ) {
        const result = await this.licenseService.addLicenses(
            orgId,
            body.amount,
            body.reason,
            user.id,
        );

        const balance = await this.licenseService.getBalance(orgId);
        return balance;
    }
}
