import { Controller, Post, Body, BadRequestException } from '@nestjs/common';
import { VerificationService } from './verification.service';
import { ApplyJoinContact } from '../../entities/applyjoincontact/apply-join-contact.entity';
import { ApplyJoinContactService } from '../applyjoincontact/apply-join-contact.service';

@Controller('verification')
export class VerificationController {
  constructor(private readonly verificationService: VerificationService,private readonly applyjoincontactService: ApplyJoinContactService) {}

  @Post('send-verification-code')
  async sendVerificationCode(@Body('email') email: string): Promise<void> {
    await this.verificationService.sendVerificationCode(email);
  }

  @Post('send-phoneverification-code')
  async sendPhoneVerificationCode(@Body('phonenumber') phonenumber: string): Promise<void> {
    await this.verificationService.sendPhoneVerificationCode(phonenumber);
  }

  @Post('submit')
  async onSubmit(
    @Body() body: any,
  ): Promise<{ ContacCaseNO: string; CaseVerifyCode: string }> {
    try {
      // 執行資料驗證
      if (
        !body.contactName ||
        !body.contactEmail||
        !body.ContactIdno||
        !body.livingCityCode||
        !body.livingAreaCode||
        !body.livingAdress
      ) {
        throw new BadRequestException('必填欄位缺失');
      }

      // 檢查幼兒年齡是否超過3歲
      if (body.childBirthDate) {
        const birthDate = new Date(body.childBirthDate);
        const today = new Date();
        
        // 計算年齡
        let age = today.getFullYear() - birthDate.getFullYear();
        const monthDiff = today.getMonth() - birthDate.getMonth();
        
        // 如果還沒到生日月份，或是到了生日月份但還沒到日期，就減一歲
        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
          age--;
        }
        
        if (age >= 3) {
          throw new BadRequestException('幼兒年齡已超過3歲，不符合申請資格');
        }
      }

      //手機驗證碼有效性檢核
      await this.verificationService.validatePhoneVerificationCode(body.contactTel, body.contactTelVerify);
      
      //Email驗證碼有效性檢核(舊case不檢查)
      if (!body.OldCaseId) {
        await this.verificationService.validateVerificationCode(body.contactEmail, body.verificationCode);
      }

      //let existingContact: ApplyJoinContact;
      let existingContact=[];
      const minCreateDT = new Date();
      minCreateDT.setDate(minCreateDT.getDate() - 31);

      // 根據 isborn 檢查是否唯一約束
      if (body.isborn) {
        // 如果 parity 是 '1'，給 parity_num 設置預設值為 0
        if (body.parity === '1' || body.parity_num === undefined || body.parity_num === null) {
          body.parity_num = 0; // 設置預設值
        }

        existingContact = await this.verificationService.findApplyJoinContactByBirthDate(
          minCreateDT,
          body.contactEmail,
          body.childBirthDate,
          body.parity,
          body.parity_num,
        );

      } else {
        existingContact = await this.verificationService.findApplyJoinContactByBornDate(
          minCreateDT,
          body.contactEmail,
          body.childBornDate,
        );
      }

      const ProcessContact = existingContact.filter(item => item.ContactStatus.trim() === '2');


      const searchParams = {
        Kidmontherid: body.momIdno ? this.applyjoincontactService.AES_Encrypt(body.momIdno, 'CIli1h1||i!!l--d') : null,
        KidId: body.childId ? this.applyjoincontactService.AES_Encrypt(body.childId, 'CIli1h1||i!!l--d') : null,
        Parity: body.parity,
        ParityNum: body.parity_num,
        AcceptedCase: true, //排除已收案
        NotClosedCase: true, //排除已結案
      };

      // 只有新申請才需要進行檢查
      if (body.ChangeHosp === '0') {
        if (searchParams) {
          const oldCaseResult = await this.applyjoincontactService.findOldCaseData(searchParams)

          if (oldCaseResult.length) {
            throw new BadRequestException(
              '親愛的家長，您好<br>您的幼童已收案，若有需要，請您選擇變更幼兒專責醫師！'
            );
          }
        }
      }
      delete body.ChangeHosp; //僅用來判斷是否要執行檢查，用完後刪除

      if (existingContact.length >= 3) {
        throw new BadRequestException(
          '親愛的家長，您好<br>當月份不得重複申請超過三次，若有需求請家長下個月份再次使用!',
        );
      }

      if (ProcessContact.length != 0) {
        throw new BadRequestException(
          '親愛的家長，您好<br>相同聯絡人信箱、幼兒生日、胎次已存在，請確認之前是否已使用過家長選擇工具。',
        );
      }

      // 呼叫服務儲存資料
      return this.verificationService.saveApplyJoinContact(
        body,
      );
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      } else {
        console.error('錯誤詳情:', error);  // 加入這行來看詳細錯誤
        throw new BadRequestException('提交資料失敗，請檢查輸入');
      }
    }
  }

  @Post('submit_change')
  async onSubmitChange(
    //@Body() applyJoinContactData: Partial<ApplyJoinContact>,
    @Body() body: any,
  ): Promise<{ ContacCaseNO: string; CaseVerifyCode: string }> {
    try {
      // 執行資料驗證
      if (
        !body.contactName || 
        !body.contactEmail
      ) {
        throw new BadRequestException('必填欄位缺失');
      }

      // 呼叫服務儲存資料
      return this.verificationService.changeApplyJoinContact(
        body,
      );
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      } else {
        throw new BadRequestException('提交資料失敗，請檢查輸入');
      }
    }
  }

  @Post('sendemail')
  async sendEmail(
    @Body()
    body: {
      email: string;
      ContacCaseNO: string;
      UserType: string;
      HospName: string;
      ListContent: any[],
      StartDate: string;
      EndDate: string;
      AppointmentListContent: string;
      SuccessListContent: string;
      PenddingListContent: string;
      NotPairListContent: string;
    },
  ) {
    const { 
      email,
      ContacCaseNO,
      UserType,
      HospName,
      ListContent,
      StartDate,
      EndDate,
      AppointmentListContent,
      SuccessListContent,
      PenddingListContent,
      NotPairListContent, 
    } = body;

    if (!email) {
      throw new BadRequestException('缺少必要的參數');
    }
    
    try {
      //發送信件
      await this.verificationService.sendEmail(
        email,
        ContacCaseNO,
        UserType,
        HospName,
        ListContent,
        StartDate,
        EndDate,
        AppointmentListContent,
        SuccessListContent,
        PenddingListContent,
        NotPairListContent,

      );

      return { success: true, message: '完成信件已成功發送' };
    } catch {
      throw new BadRequestException('發送完成信件失敗');
    }

  }

  @Post('findphonenumber')
  async findphonenumber(
    @Body() body: any,
  ): Promise<any> {
    //手機驗證碼有效性檢核
    await this.verificationService.validatePhoneVerificationCode(body.contactTel, body.contactTelVerify);

    // 呼叫查詢手機號碼相關申請案件
    return this.applyjoincontactService.findPhonenumber(
      body.contactTel,
    );
  }
}
