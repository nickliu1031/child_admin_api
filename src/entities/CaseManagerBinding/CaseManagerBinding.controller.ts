import { Controller, Get, Post, Query, Body, BadRequestException, InternalServerErrorException } from '@nestjs/common';
import { CaseManagerBindingService } from './CaseManagerBinding.service';
import { CaseManagerBinding } from './CaseManagerBinding.entity';


@Controller('CaseManagerBinding')
export class CaseManagerBindingController {
    constructor(
        private readonly caseManagerBindingService: CaseManagerBindingService,
    ) { }

    @Get()
    async findAll(): Promise<CaseManagerBinding[]> {
        return this.caseManagerBindingService.findAll();
    }

    @Get('find')
    async findOne(@Query('BindingId') BindingId: number): Promise<CaseManagerBinding> {
        return this.caseManagerBindingService.findOne(BindingId);
    }


    // 個管員綁定管理搜尋用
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

    // 變更個管員綁定狀態
    @Post('changeBindingStatus')
    async changeBindingStatus(@Body() data: any): Promise<{ BindingId: number }> {
        try {
            // 呼叫服務並確保異步操作正確執行
            await this.caseManagerBindingService.changeBindingStatus(data);

            // 修正點: 確保回傳 BindingId
            return { BindingId: data.BindingId };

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
            DoctorId: string;
            CaseManagerId: number;
            IsActive: string;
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
