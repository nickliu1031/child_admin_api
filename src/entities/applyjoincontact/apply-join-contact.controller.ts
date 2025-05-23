import { Controller, Get, Post, Query, Body } from '@nestjs/common';
import { ApplyJoinContactService } from './apply-join-contact.service';
import { ApplyJoinContact } from './apply-join-contact.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { FormsHead } from '../old_db/entity/formshead.entity';

@Controller('applyjoincontact')
export class ApplyJoinContactController {
  repository: any;
  constructor(
    private readonly applyJoinContactService: ApplyJoinContactService,
    @InjectRepository(FormsHead, 'oldConnection')  // 添加這行
    private formsHeadRepository: Repository<FormsHead>, // 添加這行
  ) { }

  @Post()
  async create(
    @Body() data: Partial<ApplyJoinContact>,
  ): Promise<ApplyJoinContact> {
    return this.applyJoinContactService.create(data);
  }

  @Get()
  async findAll(): Promise<ApplyJoinContact[]> {
    return this.applyJoinContactService.findAll();
  }

  @Post('search')
  async search(@Body() searchParams: any,) {
    return this.applyJoinContactService.search(searchParams);
  }

  @Get('find')
  async findOne(
    @Query('caseNumber') caseNumber: string = '',
  ): Promise<{
    success: boolean;
    message: string;
    object: ApplyJoinContact[];
  }> {
    try {
      const record = await this.applyJoinContactService.findOne(
        caseNumber,
        //caseverificationCode,
      );

      // 如果找到記錄，回傳成功訊息和數據
      if (record) {
        return {
          success: true,
          message: '',
          object: [record], // 將單筆記錄包裝為數組
        };
      } else {
        // 找不到記錄，回傳錯誤訊息
        return {
          success: false,
          message: 'Record not found',
          object: [],
        };
      }
    } catch (error) {
      // 捕獲可能的例外，回傳錯誤訊息
      return {
        success: false,
        message: error.message || 'An error occurred while fetching the record',
        object: [],
      };
    }
  }

  @Get('findhosp')
  async findHosp(
    @Query('hospCode') hospCode: string = '',
    @Query('caseNumber') caseNumber: string = '',
    @Query('caseAcceptListId') caseAcceptListId: number,
  ): Promise<{
    success: boolean;
    message: string;
    object: ApplyJoinContact[];
  }> {
    try {
      const record = await this.applyJoinContactService.findHosp(
        hospCode,
        caseNumber,
        caseAcceptListId,
        //caseverificationCode,
      );

      // 如果找到記錄，回傳成功訊息和數據
      if (record) {
        return {
          success: true,
          message: '',
          object: [record], // 將單筆記錄包裝為數組
        };
      } else {
        // 找不到記錄，回傳錯誤訊息
        return {
          success: false,
          message: 'Record not found',
          object: [],
        };
      }
    } catch (error) {
      // 捕獲可能的例外，回傳錯誤訊息
      return {
        success: false,
        message: error.message || 'An error occurred while fetching the record',
        object: [],
      };
    }
  }

  @Get('findbureau')
  async findBureau(
    @Query('caseNumber') caseNumber: string = '',
  ): Promise<{
    success: boolean;
    message: string;
    object: ApplyJoinContact[];
  }> {
    try {
      const record = await this.applyJoinContactService.findBureau(
        caseNumber,
        //caseverificationCode,
      );

      // 如果找到記錄，回傳成功訊息和數據
      if (record) {
        return {
          success: true,
          message: '',
          object: [record], // 將單筆記錄包裝為數組
        };
      } else {
        // 找不到記錄，回傳錯誤訊息
        return {
          success: false,
          message: 'Record not found',
          object: [],
        };
      }
    } catch (error) {
      // 捕獲可能的例外，回傳錯誤訊息
      return {
        success: false,
        message: error.message || 'An error occurred while fetching the record',
        object: [],
      };
    }
  }

   @Get('findbureauAdmin')
  async findBureauAdmin(
    @Query('caseNumber') caseNumber: string = '',
  ): Promise<{
    success: boolean;
    message: string;
    object: ApplyJoinContact[];
  }> {
    try {
      const record = await this.applyJoinContactService.findBureauAdmin(
        caseNumber,
        //caseverificationCode,
      );

      // 如果找到記錄，回傳成功訊息和數據
      if (record) {
        return {
          success: true,
          message: '',
          object: [record], // 將單筆記錄包裝為數組
        };
      } else {
        // 找不到記錄，回傳錯誤訊息
        return {
          success: false,
          message: 'Record not found',
          object: [],
        };
      }
    } catch (error) {
      // 捕獲可能的例外，回傳錯誤訊息
      return {
        success: false,
        message: error.message || 'An error occurred while fetching the record',
        object: [],
      };
    }
  }

  @Get('findphonenumber')
  async findPhonenumber(
    @Query('phonenumber') phonenumber: string = '',
  ): Promise<{
    success: boolean;
    message: string;
    object: ApplyJoinContact[];
  }> {
    try {
      const record = await this.applyJoinContactService.findPhonenumber(
        phonenumber,
      );

      // 如果找到記錄，回傳成功訊息和數據
      if (record) {
        return {
          success: true,
          message: '',
          object: [record], // 將單筆記錄包裝為數組
        };
      } else {
        // 找不到記錄，回傳錯誤訊息
        return {
          success: false,
          message: 'Record not found',
          object: [],
        };
      }
    } catch (error) {
      // 捕獲可能的例外，回傳錯誤訊息
      return {
        success: false,
        message: error.message || 'An error occurred while fetching the record',
        object: [],
      };
    }
  }

  @Post('updateApplyJoinContactCaseAcceptList')
  async updateApplyJoinContactCaseAcceptList(@Body() Params: any,) {
    return this.applyJoinContactService.updateApplyJoinContactCaseAcceptList(Params);
  }

  @Post('updateApplyJoinContactCaseAcceptListAdmin')
  async updateApplyJoinContactCaseAcceptListAdmin(@Body() Params: any,) {
    return this.applyJoinContactService.updateApplyJoinContactCaseAcceptListAdmin(Params);
  }

  @Post('findNextHosp')
  async findNextHosp(@Body() data: any): Promise<any> {
    return this.applyJoinContactService.findNextHosp(data);
  }

  @Post('findOldCase')
  async findOldCase(
    @Body() searchParams: any,
  ): Promise<{
    success: boolean;
    message: string;
    object: any[];
  }> {
    try {
      const record = await this.applyJoinContactService.findOldCaseData(searchParams);

      // 如果找到記錄，回傳成功訊息和數據
      if (record) {
        return {
          success: true,
          message: '',
          object: record, // 直接返回記錄數組
        };
      } else {
        // 找不到記錄，回傳錯誤訊息
        return {
          success: false,
          message: 'Record not found',
          object: [],
        };
      }
    } catch (error) {
      // 捕獲可能的例外，回傳錯誤訊息
      return {
        success: false,
        message: error.message || 'An error occurred while fetching the record',
        object: [],
      };
    }
  }
}
