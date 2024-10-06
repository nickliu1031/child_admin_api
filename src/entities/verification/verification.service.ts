import {
  Injectable,
  BadRequestException,
  InternalServerErrorException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as crypto from 'crypto'; // 用於生成隨機案件驗證碼
import { ApplyJoinContact } from '../applyjoincontact/apply-join-contact.entity';
import { MailerService } from '@nestjs-modules/mailer';
import { VerificationCodeLog } from '../verificationcodelog/verification-code-log.entity';

@Injectable()
export class VerificationService {
  constructor(
    @InjectRepository(ApplyJoinContact)
    private readonly applyJoinContactRepository: Repository<ApplyJoinContact>,
    @InjectRepository(VerificationCodeLog)
    private readonly verificationCodeLogRepository: Repository<VerificationCodeLog>,
    private readonly mailerService: MailerService, // 使用 NestJS 的 MailerService 發送郵件
  ) {}

  // 生成隨機驗證碼
  private generateVerificationCode(): string {
    return crypto.randomInt(100000, 999999).toString(); // 生成六位隨機數字驗證碼
  }

  // 發送驗證碼
  async sendVerificationCode(email: string): Promise<void> {
    const verificationCode = this.generateVerificationCode();

    // 記錄到 VerificationCodeLog
    await this.verificationCodeLogRepository.save({
      Email: email,
      VerificationCode: verificationCode,
      CreatedAt: new Date(),
      IsValid: true, // 初始設定為有效
    });

    // 發送 Email
    await this.mailerService.sendMail({
      to: email,
      subject: '幼兒專責系統申請帳號驗證碼',
      text: `您的 幼兒專責系統 帳號驗證碼是：${verificationCode}，此信件認證碼將於10分鐘後失效，敬請儘速完成申請作業。此為系統自動發送，請勿直接回覆。 `,
    });
  }

  // 發送完成信
  async sendFinishEmail(
    email: string,
    ContacCaseNO: string,
    CaseVerifyCode: string,
  ): Promise<void> {
    try {
      await this.mailerService.sendMail({
        to: email, // 接收者
        subject: `幼兒專責系統案件代碼[${ContacCaseNO}]申請完成通知`, // 信件主題
        text: `您的 幼兒專責系統 申請案件代碼：${ContacCaseNO}, 驗證代碼：${CaseVerifyCode}，以便您後續追蹤處理進度。
               我們將盡速與您聯繫，請您留意近日之來電。謝謝您!`,
        //若有範本可直接套用
        // template: './finish-email', // 對應到 templates 資料夾內的 finish-email.hbs
        // context: {
        //   ContacCaseNO,
        //   CaseVerifyCode,
        // },
      });
      console.log('完成信件已成功發送');
    } catch (error) {
      console.error('發送完成信件失敗:', error);
      throw new InternalServerErrorException('無法發送完成信件，請稍後再試。');
    }
  }

  // 檢查驗證碼是否在有效期內
  async validateVerificationCode(
    email: string,
    verificationCode: string,
  ): Promise<void> {
    const log = await this.verificationCodeLogRepository.findOne({
      where: {
        Email: email,
        VerificationCode: verificationCode,
        IsValid: true,
      },
      order: {
        CreatedAt: 'DESC', // 按照最新的記錄進行檢查
      },
    });

    if (!log) {
      throw new BadRequestException('驗證碼無效或已過期');
    }

    const now = new Date();
    const createdAt = log.CreatedAt;

    // 檢查是否超過 10 分鐘
    const diff = (now.getTime() - createdAt.getTime()) / 1000 / 60; // 時間差（分鐘）
    if (diff > 10) {
      throw new BadRequestException('驗證碼已過期');
    }
  }

  // 檢查是否已存在相同email,kidsBD,parity的記錄
  async findApplyJoinContact(
    email: string,
    kidsBD: Date,
    parity: number,
  ): Promise<ApplyJoinContact | undefined> {
    return this.applyJoinContactRepository.findOne({
      where: { ContacteMail: email, KidsBD: kidsBD, Parity: parity },
    });
  }

  // 儲存資料到 ApplyJoinContact
  async saveApplyJoinContact(
    data: Partial<ApplyJoinContact>,
  ): Promise<{ ContacCaseNO: string; CaseVerifyCode: string }> {
    // 生成 ContacCaseNO 和 CaseVerifyCode
    const contacCaseNO = await this.generateContacCaseNO();
    const caseVerifyCode = data.CaseVerifyCode
      ? data.CaseVerifyCode.substring(0, 6)
      : this.generateVerificationCode(); // 確保不超過6個字元//this.generateVerificationCode();
    // 檢查 KidsBD 是否為 Date，並處理日期格式轉換
    const formattedKidsBD = this.formatDateToYyyyMmDd(new Date(data.KidsBD));

    // 確保傳入資料的完整性
    const completeData: Partial<ApplyJoinContact> = {
      ...data,
      ContacCaseNO: contacCaseNO,
      CaseVerifyCode: caseVerifyCode,
      CreateDT: new Date(),
      KidsBD: new Date(formattedKidsBD),
      LivingCityCode: data.LivingCityCode || null,
      LivingAreaCode: data.LivingAreaCode || null,
      KidsHopsCode: data.KidsHopsCode || null,
      KidsHopsName: data.KidsHopsName || null,
      ContactName: data.ContactName ? data.ContactName.trim() : '',
      ContactTel: data.ContactTel ? data.ContactTel.trim() : '',
    };

    //console.log('完整的資料:', completeData); // 輸出日誌檢查資料內容

    const existingRecord = await this.applyJoinContactRepository.findOneBy({
      ContacCaseNO: completeData.ContacCaseNO,
    });

    if (existingRecord) {
      // 更新資料
      await this.applyJoinContactRepository.update(
        existingRecord.Sno,
        completeData,
      );
    } else {
      // 插入新資料
      await this.applyJoinContactRepository.insert(completeData);
    }

    // 回傳 ContacCaseNO 和 CaseVerifyCode
    return { ContacCaseNO: contacCaseNO, CaseVerifyCode: caseVerifyCode };
  }

  // 生成 ContacCaseNO
  private async generateContacCaseNO(): Promise<string> {
    const now = new Date();
    const year = now.getFullYear().toString().slice(-2); // 年末兩碼
    const month = (now.getMonth() + 1).toString().padStart(2, '0'); // 月份，補零
    const day = now.getDate().toString().padStart(2, '0'); // 日期，補零
    const time =
      now.getHours().toString().padStart(2, '0') +
      now.getMinutes().toString().padStart(2, '0'); // 時間 HHMM

    // 查詢當天的最大流水號
    const today = `${now.getFullYear()}-${month}-${day}`; // 格式為 YYYY-MM-DD
    const maxSequence = await this.applyJoinContactRepository
      .createQueryBuilder('apply')
      .where('apply.CreateDT >= :startOfDay', {
        startOfDay: `${today} 00:00:00`,
      })
      .andWhere('apply.CreateDT <= :endOfDay', {
        endOfDay: `${today} 23:59:59`,
      })
      .orderBy('apply.ContacCaseNO', 'DESC')
      .getOne();

    // 解析當日最大序號，並生成下一個序號
    let sequence = 1; // 默認為 1，如果查不到則從 1 開始
    if (maxSequence && maxSequence.ContacCaseNO) {
      const lastSequence = parseInt(maxSequence.ContacCaseNO.slice(-3)); // 取最後三碼流水號部分
      sequence = lastSequence + 1;
    }

    const sequenceStr = sequence.toString().padStart(3, '0'); // 序號，補零
    return `${year}${month}${day}P${time}${sequenceStr}`; // 組合完整編號
  }

  private formatDateToYyyyMmDd(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0'); // 月份從 0 開始
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
}
