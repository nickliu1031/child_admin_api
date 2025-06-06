import { Controller, Get, Post, Query, Body, BadRequestException, InternalServerErrorException } from '@nestjs/common';
import { CaseManagerBindingService } from './CaseManagerBinding.service';
import { CaseManagerBinding } from './CaseManagerBinding.entity';
import { HospitalCaseManager } from './HospitalCaseManager.entity';
import { AccountService } from '../account/account.service';


@Controller('CaseManagerBinding')
export class CaseManagerBindingController {
    constructor(
        private readonly caseManagerBindingService: CaseManagerBindingService,
        private readonly accountService: AccountService,
    ) { }

    @Get()
    async findAll(): Promise<CaseManagerBinding[]> {
        return this.caseManagerBindingService.findAll();
    }

    @Get('find')
    async findOne(@Query('BindingId') BindingId: number): Promise<CaseManagerBinding> {
        return this.caseManagerBindingService.findOne(BindingId);
    }

    // @Get('findCaseManager')
    // async searchForCaseManager(@Query('Account') Account: string): Promise<HospitalCaseManager> {
    //     return this.caseManagerBindingService.findCaseManager(Account);
    // }

    @Post('findCaseManager')
    async searchForCaseManager(@Body('Account') Account: string): Promise<HospitalCaseManager> {
        return this.caseManagerBindingService.findCaseManager(Account);
    }

    // 個管員綁定管理搜尋用(醫療院所)
    @Post('bindingMgmtSearchForHospital')
    async bindingMgmtSearchForHospital(@Body() searchParams: any) {
        // 字串或數字轉成陣列
        if (searchParams.status && typeof searchParams.status === 'string') {
            searchParams.status = searchParams.status.split(',');
        }

        if (searchParams.role_type && typeof searchParams.role_type === 'string') {
            searchParams.role_type = searchParams.role_type.split(',');
        }

        if (searchParams.unit_id) {
            if (typeof searchParams.unit_id === 'string') {
                searchParams.unit_id = searchParams.unit_id.split(',').map(Number);
            } else if (typeof searchParams.unit_id === 'number') {
                searchParams.unit_id = [searchParams.unit_id];
            }
        }

        return this.caseManagerBindingService.bindingMgmtSearchForHospital(searchParams);
    }

    // 個管員綁定管理搜尋用(醫師)
    @Post('bindingMgmtSearchForDoctor')
    async bindingMgmtSearchForDoctor(@Body() searchParams: any) {
        return this.caseManagerBindingService.bindingMgmtSearchForDoctor(searchParams);
    }

    // 個管員綁定管理搜尋用(個管員)
    @Post('bindingMgmtSearchForCaseManager')
    async bindingMgmtSearchForCaseManager(@Body() searchParams: any) {
        return this.caseManagerBindingService.bindingMgmtSearchForCaseManager(searchParams);
    }

    // 變更個管員綁定狀態
    @Post('changeBindingStatus')
    async changeBindingStatus(@Body() data: any): Promise<void> {
        try {
            // 拆出綁定狀態相關資料
            const bindingData = {
                BindingId: data.BindingId,
                status: data.status,
                UnbindingDT: data.UnbindingDT,
            };

            // 呼叫服務並確保異步操作正確執行
            const CaseManagerId = await this.caseManagerBindingService.changeBindingStatus(bindingData);

            // 查詢目前個管員是否還有綁定醫師
            const bindings = await this.caseManagerBindingService.findByCaseManagerId(CaseManagerId, '1');

            // 如果沒有綁定醫師即停用帳號
            if (!bindings || bindings.length === 0) {
                const accountData = {
                    account_id: data.account_id,
                    status: data.account_status,
                    ModifyUser: data.account_ModifyUser,
                    note: data.account_note,
                };
                await this.accountService.changeAccountStatus(accountData);
            }
            return;
        } catch (error) {
            if (error instanceof BadRequestException) {
                throw error;
            } else {
                console.error('錯誤詳情:', error);
                throw new InternalServerErrorException('提交資料失敗，請稍後重試');
            }
        }
    }

    // 建立一筆新的綁定資料
    @Post('createBinding')
    async createBinding(
        @Body()
        body: {
            HospitalDoctorId: string;
            CaseManagerId: string;
        },
    ) {
        try {
            await this.caseManagerBindingService.createBinding(body);
            return { success: true, message: '綁定成功' };
        } catch (error) {
            if (error instanceof BadRequestException) {
                throw error;
            } else {
                console.error('錯誤詳情:', error);
                throw new InternalServerErrorException('綁定失敗');
            }
        }
    }
}
