import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import { ApplyJoinContactService } from './apply-join-contact.service';
import { ApplyJoinContact } from './apply-join-contact.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { FormsHead } from '../old_db/entity/formshead.entity';
import { ApiAccessGuard } from '../ApiAccess/api-access.guard';

@UseGuards(ApiAccessGuard)
@Controller('applyjoincontact')
export class ApplyJoinContactController {
  repository: any;
  constructor(
    private readonly applyJoinContactService: ApplyJoinContactService,
    @InjectRepository(FormsHead, 'oldConnection')  // 添加這行
    private formsHeadRepository: Repository<FormsHead>, // 添加這行
  ) { }

  @Post('search')
  async search(@Body() searchParams: any,) {
    return this.applyJoinContactService.search(searchParams);
  }

  @Post('find')
  async findOne(
    @Body() body: { caseNumber: string },
  ): Promise<{
    success: boolean;
    message: string;
    object: ApplyJoinContact[];
  }> {
    const { caseNumber = '' } = body;
    try {
      const record = await this.applyJoinContactService.findOne(caseNumber);
      return record ? {
        success: true,
        message: '',
        object: [record],
      } : {
        success: false,
        message: 'Record not found',
        object: [],
      };
    } catch (error) {
      return {
        success: false,
        message: error.message || 'An error occurred while fetching the record',
        object: [],
      };
    }
  }

  @Post('findhosp')
  async findHosp(
    @Body() body: { hospCode: string, caseNumber: string, caseAcceptListId: number },
  ): Promise<{
    success: boolean;
    message: string;
    object: ApplyJoinContact[];
  }> {
    const { hospCode = '', caseNumber = '', caseAcceptListId } = body;
    try {
      const record = await this.applyJoinContactService.findHosp(
        hospCode,
        caseNumber,
        caseAcceptListId,
      );
      return record ? {
        success: true,
        message: '',
        object: [record],
      } : {
        success: false,
        message: 'Record not found',
        object: [],
      };
    } catch (error) {
      return {
        success: false,
        message: error.message || 'An error occurred while fetching the record',
        object: [],
      };
    }
  }

  @Post('findbureau')
  async findBureau(
    @Body() body: { caseNumber: string },
  ): Promise<{
    success: boolean;
    message: string;
    object: ApplyJoinContact[];
  }> {
    const { caseNumber = '' } = body;
    try {
      const record = await this.applyJoinContactService.findBureau(caseNumber);
      return record ? {
        success: true,
        message: '',
        object: [record],
      } : {
        success: false,
        message: 'Record not found',
        object: [],
      };
    } catch (error) {
      return {
        success: false,
        message: error.message || 'An error occurred while fetching the record',
        object: [],
      };
    }
  }

  @Post('findbureauAdmin')
  async findBureauAdmin(
    @Body() body: { caseNumber: string },
  ): Promise<{
    success: boolean;
    message: string;
    object: ApplyJoinContact[];
  }> {
    const { caseNumber = '' } = body;
    try {
      const record = await this.applyJoinContactService.findBureauAdmin(caseNumber);
      return record ? {
        success: true,
        message: '',
        object: [record],
      } : {
        success: false,
        message: 'Record not found',
        object: [],
      };
    } catch (error) {
      return {
        success: false,
        message: error.message || 'An error occurred while fetching the record',
        object: [],
      };
    }
  }

  // @Post('findphonenumber')
  // async findPhonenumber(
  //   @Body() body: { phonenumber: string },
  // ): Promise<{
  //   success: boolean;
  //   message: string;
  //   object: ApplyJoinContact[];
  // }> {
  //   const { phonenumber = '' } = body;
  //   try {
  //     const record = await this.applyJoinContactService.findPhonenumber(phonenumber);
  //     return record ? {
  //       success: true,
  //       message: '',
  //       object: [record],
  //     } : {
  //       success: false,
  //       message: 'Record not found',
  //       object: [],
  //     };
  //   } catch (error) {
  //     return {
  //       success: false,
  //       message: error.message || 'An error occurred while fetching the record',
  //       object: [],
  //     };
  //   }
  // }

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

  @Post('findOldCaseAdmin')
  async findOldCaseAdmin(
    @Body() searchParams: any,
  ): Promise<{
    success: boolean;
    message: string;
    object: any[];
  }> {
    try {
      const key = 'CIli1h1||i!!l--d'; // 舊系統一致的解密 key

      // 🔐 查詢前加密查詢條件
      const encryptedParams = {
        ...searchParams,
        // 加密身分證欄位，避免原文比對失敗
        Kidmontherid: searchParams.Kidmontherid
          ? this.applyJoinContactService.AES_Encrypt(searchParams.Kidmontherid, key)
          : null,
        KidId: searchParams.KidId
          ? this.applyJoinContactService.AES_Encrypt(searchParams.KidId, key)
          : null,
        ContactIdno: searchParams.ContactIdno
          ? this.applyJoinContactService.AES_Encrypt(searchParams.ContactIdno, key)
          : null,
      };

      const record = await this.applyJoinContactService.findOldCaseData(encryptedParams);

      // 如果找到記錄，回傳成功訊息和數據
      if (record && record.length > 0) {
        const decryptedRecords = record.map((item) => {
          return {
            ...item,
            Kidmontherid: item.Kidmontherid
              ? this.applyJoinContactService.AES_Decrypt(item.Kidmontherid, key)
              : '',
            KidId: item.KidId
              ? this.applyJoinContactService.AES_Decrypt(item.KidId, key)
              : '',
            ContactIdno: item.ContactIdno
              ? this.applyJoinContactService.AES_Decrypt(item.ContactIdno, key)
              : '',
          };
        });

        return {
          success: true,
          message: '',
          object: decryptedRecords,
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
