import {
  Injectable,
  BadRequestException,
  InternalServerErrorException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { MoreThan, Repository } from 'typeorm';
import * as crypto from 'crypto'; // 用於生成隨機案件驗證碼
import { ApplyJoinContact } from '../applyjoincontact/apply-join-contact.entity';
import { MailerService } from '@nestjs-modules/mailer';
import { VerificationCodeLog } from '../verificationcodelog/verification-code-log.entity';
import { PhoneVerificationCodeLog } from '../Phoneverificationcodelog/phoneverification-code-log.entity';
import { PriorityList } from '../PriorityList/priority-list.entity';
import { SmsService } from '../../common/sms.service';
import { ApplyJoinContactService } from '../applyjoincontact/apply-join-contact.service';
import { CaseAcceptList } from '../caseAcceptList/case-accept-list.entity';
import { CityAreaService } from '../cityarea/cityarea.service';


@Injectable()
export class VerificationService {
  cityAreaRepository: any;
  //caseAcceptListRepository: any;
  constructor(
    @InjectRepository(ApplyJoinContact)
    private readonly applyJoinContactRepository: Repository<ApplyJoinContact>,
    @InjectRepository(VerificationCodeLog)
    private readonly verificationCodeLogRepository: Repository<VerificationCodeLog>,
    @InjectRepository(PhoneVerificationCodeLog)
    private readonly phoneverificationCodeLogRepository: Repository<PhoneVerificationCodeLog>,
    @InjectRepository(PriorityList)
    private readonly priorityListRepository: Repository<PriorityList>,
    @InjectRepository(CaseAcceptList)
    private readonly caseAcceptListRepository: Repository<CaseAcceptList>,
    private readonly mailerService: MailerService, // 使用 NestJS 的 MailerService 發送郵件
    private smsService: SmsService,
    private readonly applyJoinContactService: ApplyJoinContactService,
    private readonly cityAreaService: CityAreaService,

  ) {
  }

  // 生成隨機驗證碼
  private generateVerificationCode(): string {
    return crypto.randomInt(100000, 999999).toString(); // 生成六位隨機數字驗證碼
  }

  // 發送email驗證碼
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


  /**
   * 發送手機驗證碼
   * @param to 接收者的手機號碼
   * @param message 要發送的簡訊內容
   */
  async sendPhoneVerificationCode(to: string): Promise<{
    success: boolean;
    message: string;
    object: PhoneVerificationCodeLog[];
  }> {
    const verificationCode = this.generateVerificationCode();
    // 記錄到 phoneverificationCodeLogRepository
    await this.phoneverificationCodeLogRepository.save({
      PhoneNumber: to,
      VerificationCode: verificationCode,
      CreatedAt: new Date(),
      IsValid: true, // 初始設定為有效
    });

    const message = `【幼兒專責醫師制度系統身分驗證】 親愛的使用者您好，您的手機驗證碼是：${verificationCode}。請於10分鐘內輸入並完成驗證，謝謝。 `;
    const smsResult = await this.smsService.sendSms(to, message);
    if (smsResult.success) {
      return {
        success: true,
        message: smsResult.message,
        object: smsResult.object
      };
    } else {
      return {
        success: false,
        message: smsResult.message,
        object: []
      };
    }
  }


  //發送信件
  /**
   * 發送通知信件
   * @param email 接收者郵件
   * @param ContacCaseNO 案件號碼
   * @param UserType 類型 
   * @param HospName 醫院名稱
   * @param ListContent 收案清單<table></table>
   * @param StartDate 每7天發送的起日
   * @param EndDate 每7天發送的迄日
   */
  async sendEmail(
    email: string,
    ContacCaseNO: string,
    UserType: string,
    HospName: string,
    ListContent: any[],
    StartDate: string,
    EndDate: string,
  ): Promise<void> {
    try {
      const { subject, html } = this.getEmailContent(
        ContacCaseNO,
        UserType,
        HospName,
        ListContent,
        StartDate,
        EndDate,
      );

      // 發送郵件
      await this.mailerService.sendMail({
        to: email,
        subject: subject,
        html: html,
      });
    } catch (error) {
      console.error('發送完成信件失敗:', error);
      throw new InternalServerErrorException('無法發送完成信件，請稍後再試。');
    }
  }


  private getEmailContent(
    ContacCaseNO: string,
    UserType: string,
    HospName: string,
    ListContent: any[],
    StartDate: string,
    EndDate: string,
  ): { subject: string; html: string } {
    let subject = '';
    let html = '';

    // 自定義通知內容（不套用任何樣板）
    if (UserType === 'CustomNotify') {
      subject = ListContent[0]?.subject || '任務通知';
      html = ListContent[0]?.html || '<p>任務完成</p>';
      return { subject, html };
    }

    switch (UserType) {
      /***前台家長送出後發送***/
      //1.to家長-收到申請完成通知信件(含案號)
      case 'FinishToParent':
        subject = `【幼兒專責醫師制度計畫通知】案件編號${ContacCaseNO}申請預約幼兒專責醫師照護服務通知`;
        html = `
          <p>敬愛的家長您好：</p>
          <p>感謝您於幼兒專責醫師媒合平台申請預約加入幼兒專責醫師制度計畫之照護服務，<br>
          您的<strong style="font-weight:bolder;">申請案件編號</strong>為<strong style="font-weight:bolder;">${ContacCaseNO}</strong>。</p>

          <p>我們已依您所選填之醫療機構志願序，通知醫療機構確認，後續將再發信通知您預約媒合的結果，<br>
          請耐心等候，<strong style="color:red;">您亦可依透過聯絡人手機驗證進行媒合進度查詢</string>，謝謝您！</p>
          
          <p>提醒：此信件為系統自動發送，請勿直接回覆</p>
          <p>祝您平安順心<br>
          幼兒專責醫師制度計畫管理團隊 敬上</p>
        `;
        break;

      /***前台家長送出後發送及啟動下一志願時***/
      //2.to醫療院所-收到待收案通知信件
      case 'FinishToHosp':
        const FinishToHosptableRows = ListContent.map((item, index) => `
          <tr>
            <td style="border: 1px solid #ddd; padding: 8px; width: 10%; text-align: center; word-wrap: break-word; white-space: normal;">${index + 1}</td>
            <td style="border: 1px solid #ddd; padding: 8px; width: 45%; text-align: center; word-wrap: break-word; white-space: normal;">${item.ContacCaseNO}</td>
            <td style="border: 1px solid #ddd; padding: 8px; width: 45%; text-align: center; word-wrap: break-word; white-space: normal;">${item.DoctorName}</td>
          </tr>
        `).join('');

        const FinishToHosptableHTML = `
          <table style="border-collapse: collapse; width: 65%; margin: 20px 0;">
            <thead>
              <tr>
                <th style="border: 1px solid #ddd; padding: 8px; background-color: #f2f2f2; width: 10%; text-align: center;">編號</th>
                <th style="border: 1px solid #ddd; padding: 8px; background-color: #f2f2f2; width: 45%; text-align: center;">案件編號</th>
                <th style="border: 1px solid #ddd; padding: 8px; background-color: #f2f2f2; width: 45%; text-align: center;">醫師姓名</th>
              </tr>
            </thead>
            <tbody>
              ${FinishToHosptableRows}
            </tbody>
          </table>
        `;

        subject = `【幼兒專責醫師制度計畫通知】案件編號${ContacCaseNO}申請預約加入貴院/診所`;
        html = `
          <p>敬愛的幼兒專責醫師制度計畫夥伴您好：</p>
          <p>通知您，有民眾申請預約加入貴院/診所之幼兒專責醫師制度計畫照護服務【案件編號${ContacCaseNO}】，<br>
            請登入衛生福利部「幼兒專責醫師媒合平台」（路徑：衛生福利部官網-宣傳訊息-幼兒專責醫師媒合平台）進行收案作業；
            <strong style="color:red;">如未能同意收案</strong>，請協助說明原因。<br></p>

          ${FinishToHosptableHTML}

          <p>若貴院/診所同意收案，後續請協助<strong style="font-weight:bolder;">取得「通知函」後</strong>至「衛生福利部幼兒專責醫師
            個案管理資訊系統」匯入幼兒個案資料檔案，以完成收案作業，謝謝您！</p>
          <p>如有疑問，請洽系統客服人員或「優化兒童醫療照護計畫協調管理中心」窗口（聯絡資訊詳見「幼兒專責醫師媒合平台」首頁）。</p>
          <p><strong style="font-weight:bolder;">提醒：此信件為系統自動發送，請勿直接回覆</strong></p>
          <p>感謝您為幼兒專責醫師制度計畫的付出，</p>
          <p>祝您平安順心<br>
          幼兒專責醫師制度計畫管理團隊 敬上</p>
        `;
        break;

      /***後台按下"同意"後發送***/
      //3.to醫療院所同意收案後，系統發送予家長通知媒合成功之信件內容
      case 'AgreeToParent':
        subject = `【幼兒專責醫師制度計畫通知】案件編號${ContacCaseNO}幼兒專責醫師申請預約媒合成功通知`;
        html = `
          <p>敬愛的家長您好：</p>
          <p>您申請加入幼兒專責醫師制度計畫照護服務【案件編號${ContacCaseNO}】，<br>
            已成功預約媒合至${HospName}，<strong style="color:red;">您</strong>可持「兒童健康手冊」逕至該院/診所簽署通知函以確認<br>
            擇定專責醫師，或者該院/診所將與您聯繫，請您留意近日來電。謝謝您！</p>
          <br>
          <p><strong style="font-weight:bolder;">提醒：此信件為系統自動發送，請勿直接回覆</strong></p>
          <br>

          <p>祝您平安順心<br>
          幼兒專責醫師制度計畫管理團隊 敬上</p>
        `;
        break;

      /***當無下一家醫療院所時發送或排程檢查超過48小時***/
      //4.to衛生局-即時通知衛生局無法媒合案件列表
      case 'NonAgreeToBureau':
        const NonAgreetableRows = ListContent.map((item, index) => `
          <tr>
            <td style="border: 1px solid #ddd; padding: 8px; width: 10%; text-align: center; word-wrap: break-word; white-space: normal;">${index + 1}</td>
            <td style="border: 1px solid #ddd; padding: 8px; width: 45%; text-align: center; word-wrap: break-word; white-space: normal;">${item.ContacCaseNO}</td>
            <td style="border: 1px solid #ddd; padding: 8px; width: 45%; text-align: center; word-wrap: break-word; white-space: normal;">${item.ContactName}</td>
          </tr>
        `).join('');

        const NonAgreetableHTML = `
          <table style="border-collapse: collapse; width: 65%; margin: 20px 0;">
            <thead>
              <tr>
                <th style="border: 1px solid #ddd; padding: 8px; background-color: #f2f2f2; width: 10%; text-align: center;">編號</th>
                <th style="border: 1px solid #ddd; padding: 8px; background-color: #f2f2f2; width: 45%; text-align: center;">案件編號</th>
                <th style="border: 1px solid #ddd; padding: 8px; background-color: #f2f2f2; width: 45%; text-align: center;">聯絡人姓名</th>
              </tr>
            </thead>
            <tbody>
              ${NonAgreetableRows}
            </tbody>
          </table>
        `;

        subject = `【幼兒專責醫師制度計畫通知】無法媒合案件，請貴局協助`;
        html = `
          <p>敬愛的${HospName}夥伴您好：</p>
          <p>通知您，以下為貴轄內申請預約加入幼兒專責醫師制度計畫照護服務，但無法成功媒合的個案，個案詳細資料及媒合情形，</p>
          <p>請登入衛生福利部「幼兒專責醫師媒合平台」（路徑：衛生福利部官網-宣傳資料-幼兒專責醫師媒合平台）查看。</p>
          <p>請於預約狀態選擇「待協助媒合」並查詢，點選功能操作>檢視進到該個案管理頁面，</p>
          <p>並請於「協助媒合院所資訊」欄位選擇協助個案媒合之幼兒專責醫師後送出媒合，謝謝。</p>
          <br>

          ${NonAgreetableHTML}

          <p>如有疑問，請洽系統客服人員或「優化兒童醫療照護計畫協調管理中心」窗口（聯絡資訊詳見「幼兒專責醫師媒合平台」首頁）。</p>
          <br>
          <p><strong style="font-weight:bolder;">提醒：此信件為系統自動發送，請勿直接回覆</strong></p>
          <p>感謝您為幼兒專責醫師制度計畫的付出，<br>
            祝您平安順心<br>
          幼兒專責醫師制度計畫管理團隊 敬上</p>
        `;
        break;

      /***變更幼兒專責醫師***/
      //5.to衛生局-即時通知衛生局家長申請變更幼兒專責醫師
      case 'ChangeToBureau':
        const changeTableRows = ListContent.map((item, index) => `
          <tr>
            <td style="border: 1px solid #ddd; padding: 8px; width: 10%; text-align: center; word-wrap: break-word; white-space: normal;">${index + 1}</td>
            <td style="border: 1px solid #ddd; padding: 8px; width: 20%; text-align: center; word-wrap: break-word; white-space: normal;">${ContacCaseNO}</td>
            <td style="border: 1px solid #ddd; padding: 8px; width: 20%; text-align: center; word-wrap: break-word; white-space: normal;">${item.ContactName}</td>
            <td style="border: 1px solid #ddd; padding: 8px; width: 20%; text-align: center; word-wrap: break-word; white-space: normal;">${item.ContactTel}</td>
            <td style="border: 1px solid #ddd; padding: 8px; width: 30%; text-align: center; word-wrap: break-word; white-space: normal;">${item.hospname}</td>
          </tr>
        `).join('');

        const changeTableHTML = `
          <table style="border-collapse: collapse; width: 80%; margin: 20px 0;">
            <thead>
              <tr>
                <th style="border: 1px solid #ddd; padding: 8px; background-color: #f2f2f2; width: 10%; text-align: center;">編號</th>
                <th style="border: 1px solid #ddd; padding: 8px; background-color: #f2f2f2; width: 20%; text-align: center;">幼兒身分證號</th>
                <th style="border: 1px solid #ddd; padding: 8px; background-color: #f2f2f2; width: 20%; text-align: center;">聯絡人姓名</th>
                <th style="border: 1px solid #ddd; padding: 8px; background-color: #f2f2f2; width: 20%; text-align: center;">聯絡人聯絡電話</th>
                <th style="border: 1px solid #ddd; padding: 8px; background-color: #f2f2f2; width: 30%; text-align: center;">原收案醫療院所</th>
              </tr>
            </thead>
            <tbody>
              ${changeTableRows}
            </tbody>
          </table>
        `;

        subject = `【幼兒專責醫師制度計畫通知】申請變更幼兒專責醫師案件`;
        html = `
          <p>敬愛的${HospName}夥伴您好：</p>
          <p>通知您，以下為貴局轄內申請變更幼兒專責醫師之個案，請至衛生福利部「幼兒專責醫師個案管理資訊系統」協助原收案醫療機構結案。</p>
          <br>

          ${changeTableHTML}

          <p>如有疑問，請洽系統客服人員或「優化兒童醫療照護計畫協調管理中心」窗口（聯絡資訊詳見「幼兒專責醫師媒合平台」首頁）。</p>
          <br>
          <p><strong style="font-weight:bolder;">提醒：此信件為系統自動發送，請勿直接回覆</strong></p>
          <p>感謝您為幼兒專責醫師制度計畫的付出，<br>
            祝您平安順心<br>
          幼兒專責醫師制度計畫管理團隊 敬上</p>
        `;
        break;

      /***變更幼兒專責醫師***/
      //6.to醫療院所-即時通知原 (舊)醫療院所家長申請變更幼兒專責醫師（成案後）
      case 'ChangeToHosp':
        const ChangeToHosptableRows = ListContent.map((item, index) => `
          <tr>
            <td style="border: 1px solid #ddd; padding: 8px; width: 10%; text-align: center; word-wrap: break-word; white-space: normal;">${index + 1}</td>
            <td style="border: 1px solid #ddd; padding: 8px; width: 45%; text-align: center; word-wrap: break-word; white-space: normal;">${item.ContacCaseNO}</td>
            <td style="border: 1px solid #ddd; padding: 8px; width: 45%; text-align: center; word-wrap: break-word; white-space: normal;">${item.DoctorName}</td>
          </tr>
        `).join('');

        const ChangeToHosptableHTML = `
          <table style="border-collapse: collapse; width: 65%; margin: 20px 0;">
            <thead>
              <tr>
                <th style="border: 1px solid #ddd; padding: 8px; background-color: #f2f2f2; width: 10%; text-align: center;">編號</th>
                <th style="border: 1px solid #ddd; padding: 8px; background-color: #f2f2f2; width: 45%; text-align: center;">案件編號</th>
                <th style="border: 1px solid #ddd; padding: 8px; background-color: #f2f2f2; width: 45%; text-align: center;">醫師姓名</th>
              </tr>
            </thead>
            <tbody>
              ${ChangeToHosptableRows}
            </tbody>
          </table>
        `;

        

        subject = `【幼兒專責醫師制度計畫通知】案件編號${ContacCaseNO}申請變更幼兒專責醫師`;
        html = `
          <p>敬愛的幼兒專責醫師制度計畫夥伴您好：</p>
          <p>通知您，有民眾申請終止與貴院/診所之幼兒專責醫師制度計畫照護服務【案件編號${ContacCaseNO}】，後續可至衛生福利部「幼兒專責醫師媒合平台」
            （路徑：衛生福利部官網-宣傳資料-幼兒專責醫師媒合平台）查看個案狀態。</p>
             案管理資訊系統」協助原收案醫療機構結案。</p>

          ${ChangeToHosptableHTML}

          <p>如有疑問，請洽系統客服人員或「優化兒童醫療照護計畫協調管理中心」窗口（聯絡資訊詳見「幼兒專責醫師媒合平台」首頁）。</p>
          <br>
          <p><strong style="font-weight:bolder;">提醒：此信件為系統自動發送，請勿直接回覆<strong></p>
          <p>感謝您為幼兒專責醫師制度計畫的付出，<br>
             祝您平安順心<br>
             幼兒專責醫師制度計畫管理團隊 敬上</p>
        `;
        break;

      /***後台排程-比對與舊系統資料比對***/
      //7.to家長-(情境-家長使用媒合平台申請幼兒專責醫師後，又自行前往鄰近診所被收案)
      case 'NonPairToParent':
        subject = `【幼兒專責醫師制度計畫通知】案件編號${ContacCaseNO}已收案通知`;
        html = `
          <p>敬愛的家長您好：</p>
          <p>您曾於衛生福利部「幼兒專責醫師媒合平台」申請預約加入幼兒專責醫師制度計畫照護服務，因為得知您的寶寶在預約後另於${HospName}收案，</p>
          <p>系統已將您的寶寶正式登錄於${HospName}收案。</p>
          <br>
          <p>如有疑問，請洽系統客服人員或「優化兒童醫療照護計畫協調管理中心」窗口（聯絡資訊詳見「幼兒專責醫師媒合平台」首頁）。</p>
          <br>
          <br>
          <p><strong style="font-weight:bolder;">提醒：此信件為系統自動發送，請勿直接回覆<strong></p>
          <p>祝您平安順心<br>
             幼兒專責醫師制度計畫管理團隊 敬上</p>
        `;
        break;

      //8.to醫療院所-醫療院所(情境-家長使用媒合平台申請幼兒專責醫師後，又前往鄰近診所被收案)
      case 'NonPairToHosp':
        subject = `【幼兒專責醫師制度計畫通知】案件編號${ContacCaseNO}已於其他醫療院所收案`;
        html = `
          <p>敬愛的幼兒專責醫師制度計畫夥伴您好：</p>
          <p>通知您，案件編號${ContacCaseNO}已自行由其他醫療機構收案，將終止貴院/診所對該個案之相關管理流程。</p>
          <p>詳請可登入衛生福利部「幼兒專責醫師媒合平台」（路徑：衛生福利部官網-宣傳資料-幼兒專責醫師媒合平台）查看。</p>
          <br>
          <p>如有疑問，請洽系統客服人員或「優化兒童醫療照護計畫協調管理中心」窗口（聯絡資訊詳見「幼兒專責醫師媒合平台」首頁）。</p>
          <br>
          <br>
          <p><strong style="font-weight:bolder;">提醒：此信件為系統自動發送，請勿直接回覆<strong></p>
          <p>感謝您為幼兒專責醫師制度計畫的付出，
             祝您平安順心<br>
             幼兒專責醫師制度計畫管理團隊 敬上</p>
        `;
        break;

      /***後台排程-每7天彙整一次***/
      //9.to衛生局-每7天彙整一次民眾使用幼兒專責醫師媒合平台狀況予各縣市政府衛生局
      case 'WeeklyToBureau':
        const AppointmentListContentRows = ListContent
          .filter(item => item.type === 'CaseSeq1') // 只篩選 CaseSeq1
          .map((item, index) => `
          <tr>
            <td style="border: 1px solid #ddd; padding: 8px; width: 8%; text-align: center; word-wrap: break-word; white-space: normal;">${index + 1}</td>
            <td style="border: 1px solid #ddd; padding: 8px; width: 8%; text-align: center; word-wrap: break-word; white-space: normal;">${item.ContacCaseNO}</td>
            <td style="border: 1px solid #ddd; padding: 8px; width: 8%; text-align: center; word-wrap: break-word; white-space: normal;">${item.AreaName}</td>
            <td style="border: 1px solid #ddd; padding: 8px; width: 8%; text-align: center; word-wrap: break-word; white-space: normal;">${item.ContactName}</td>
            <td style="border: 1px solid #ddd; padding: 8px; width: 20%; text-align: center; word-wrap: break-word; white-space: normal;">${item.HospName}</td>
            <td style="border: 1px solid #ddd; padding: 8px; width: 8%; text-align: center; word-wrap: break-word; white-space: normal;">${item.ModifyDT}</td>
            
          </tr>
        `).join('');

        const AppointmentListContentHTML = `
          <table style="border-collapse: collapse; width: 90%; margin: 20px 0;">
            <thead>
              <tr>
                <th style="border: 1px solid #ddd; padding: 8px; background-color: #f2f2f2; width: 8%; text-align: center;">編號</th>
                <th style="border: 1px solid #ddd; padding: 8px; background-color: #f2f2f2; width: 8%; text-align: center;">案件編號</th>
                <th style="border: 1px solid #ddd; padding: 8px; background-color: #f2f2f2; width: 8%; text-align: center;">區域</th>
                <th style="border: 1px solid #ddd; padding: 8px; background-color: #f2f2f2; width: 8%; text-align: center;">聯絡人姓名</th>
                <th style="border: 1px solid #ddd; padding: 8px; background-color: #f2f2f2; width: 20%; text-align: center;">醫療院所</th>
                <th style="border: 1px solid #ddd; padding: 8px; background-color: #f2f2f2; width: 8%; text-align: center;">申請日期</th>
                
              </tr>
            </thead>
            <tbody>
              ${AppointmentListContentRows}
            </tbody>
          </table>
        `;

        const SuccessListContentRows = ListContent
          .filter(item => item.type === 'AcceptCases') // 只篩選 AcceptCases
          .map((item, index) => `
          <tr>
            <td style="border: 1px solid #ddd; padding: 8px; width: 8%; text-align: center; word-wrap: break-word; white-space: normal;">${index + 1}</td>
            <td style="border: 1px solid #ddd; padding: 8px; width: 8%; text-align: center; word-wrap: break-word; white-space: normal;">${item.ContacCaseNO}</td>
            <td style="border: 1px solid #ddd; padding: 8px; width: 8%; text-align: center; word-wrap: break-word; white-space: normal;">${item.AreaName}</td>
            <td style="border: 1px solid #ddd; padding: 8px; width: 8%; text-align: center; word-wrap: break-word; white-space: normal;">${item.ContactName}</td>
            <td style="border: 1px solid #ddd; padding: 8px; width: 20%; text-align: center; word-wrap: break-word; white-space: normal;">${item.HospName}</td>
            <td style="border: 1px solid #ddd; padding: 8px; width: 8%; text-align: center; word-wrap: break-word; white-space: normal;">${item.ModifyDT}</td>
          </tr>
        `).join('');

        const SuccessListContentHTML = `
          <table style="border-collapse: collapse; width: 90%; margin: 20px 0;">
            <thead>
              <tr>
                <th style="border: 1px solid #ddd; padding: 8px; background-color: #f2f2f2; width: 8%; text-align: center;">編號</th>
                <th style="border: 1px solid #ddd; padding: 8px; background-color: #f2f2f2; width: 8%; text-align: center;">案件編號</th>                
                <th style="border: 1px solid #ddd; padding: 8px; background-color: #f2f2f2; width: 8%; text-align: center;">區域</th>
                <th style="border: 1px solid #ddd; padding: 8px; background-color: #f2f2f2; width: 8%; text-align: center;">聯絡人姓名</th>
                <th style="border: 1px solid #ddd; padding: 8px; background-color: #f2f2f2; width: 20%; text-align: center;">醫療院所</th>
                <th style="border: 1px solid #ddd; padding: 8px; background-color: #f2f2f2; width: 8%; text-align: center;">收案日期</th>
              </tr>
            </thead>
            <tbody>
              ${SuccessListContentRows}
            </tbody>
          </table>
        `;

        const PenddingListContentRows = ListContent
          .filter(item => item.type === 'RejectCases') // 只篩選 RejectCases
          .map((item, index) => `
          <tr>
            <td style="border: 1px solid #ddd; padding: 8px; width: 8%; text-align: center; word-wrap: break-word; white-space: normal;">${index + 1}</td>
            <td style="border: 1px solid #ddd; padding: 8px; width: 8%; text-align: center; word-wrap: break-word; white-space: normal;">${item.ContacCaseNO}</td>
            <td style="border: 1px solid #ddd; padding: 8px; width: 8%; text-align: center; word-wrap: break-word; white-space: normal;">${item.AreaName}</td>
            <td style="border: 1px solid #ddd; padding: 8px; width: 8%; text-align: center; word-wrap: break-word; white-space: normal;">${item.ContactName}</td>
            <td style="border: 1px solid #ddd; padding: 8px; width: 20%; text-align: center; word-wrap: break-word; white-space: normal;">${item.HospName}</td>
            <td style="border: 1px solid #ddd; padding: 8px; width: 8%; text-align: center; word-wrap: break-word; white-space: normal;">${item.ModifyDT}</td>
            <td style="border: 1px solid #ddd; padding: 8px; width: 8%; text-align: center; word-wrap: break-word; white-space: normal;">${item.StatusOther}</td>
          </tr>
        `).join('');

        const PenddingListContentHTML = `
          <table style="border-collapse: collapse; width: 90%; margin: 20px 0;">
            <thead>
              <tr>
                <th style="border: 1px solid #ddd; padding: 8px; background-color: #f2f2f2; width: 8%; text-align: center;">編號</th>
                <th style="border: 1px solid #ddd; padding: 8px; background-color: #f2f2f2; width: 8%; text-align: center;">案件編號</th>                
                <th style="border: 1px solid #ddd; padding: 8px; background-color: #f2f2f2; width: 8%; text-align: center;">區域</th>
                <th style="border: 1px solid #ddd; padding: 8px; background-color: #f2f2f2; width: 8%; text-align: center;">聯絡人姓名</th>
                <th style="border: 1px solid #ddd; padding: 8px; background-color: #f2f2f2; width: 20%; text-align: center;">醫療院所</th>
                <th style="border: 1px solid #ddd; padding: 8px; background-color: #f2f2f2; width: 8%; text-align: center;">未能同意收案日期</th>
                <th style="border: 1px solid #ddd; padding: 8px; background-color: #f2f2f2; width: 8%; text-align: center;">未能同意收案原因</th>
              </tr>
            </thead>
            <tbody>
              ${PenddingListContentRows}
            </tbody>
          </table>
        `;

        const StoppedListContentRows = ListContent
          .filter(item => item.type === 'StoppedCases') // 只篩選 StoppedCases
          .map((item, index) => `
          <tr>
            <td style="border: 1px solid #ddd; padding: 8px; width: 8%; text-align: center; word-wrap: break-word; white-space: normal;">${index + 1}</td>
            <td style="border: 1px solid #ddd; padding: 8px; width: 8%; text-align: center; word-wrap: break-word; white-space: normal;">${item.ContacCaseNO}</td>
            <td style="border: 1px solid #ddd; padding: 8px; width: 8%; text-align: center; word-wrap: break-word; white-space: normal;">${item.AreaName}</td>
            <td style="border: 1px solid #ddd; padding: 8px; width: 8%; text-align: center; word-wrap: break-word; white-space: normal;">${item.ContactName}</td>
            <td style="border: 1px solid #ddd; padding: 8px; width: 20%; text-align: center; word-wrap: break-word; white-space: normal;">${item.HospName}</td>
            <td style="border: 1px solid #ddd; padding: 8px; width: 8%; text-align: center; word-wrap: break-word; white-space: normal;">${item.ModifyDT}</td>
          </tr>
        `).join('');

        const StoppedListContentHTML = `
          <table style="border-collapse: collapse; width: 90%; margin: 20px 0;">
            <thead>
              <tr>
                <th style="border: 1px solid #ddd; padding: 8px; background-color: #f2f2f2; width: 8%; text-align: center;">編號</th>
                <th style="border: 1px solid #ddd; padding: 8px; background-color: #f2f2f2; width: 8%; text-align: center;">案件編號</th>
                <th style="border: 1px solid #ddd; padding: 8px; background-color: #f2f2f2; width: 8%; text-align: center;">區域</th>
                <th style="border: 1px solid #ddd; padding: 8px; background-color: #f2f2f2; width: 8%; text-align: center;">聯絡人姓名</th>
                <th style="border: 1px solid #ddd; padding: 8px; background-color: #f2f2f2; width: 20%; text-align: center;">醫療院所</th>
                <th style="border: 1px solid #ddd; padding: 8px; background-color: #f2f2f2; width: 8%; text-align: center;">日期</th>
              </tr>
            </thead>
            <tbody>
              ${StoppedListContentRows}
            </tbody>
          </table>
        `;

        subject = `【幼兒專責醫師制度計畫通知】${StartDate}-${EndDate}幼兒專責醫師媒合平台申請案件報表`;
        html = `
          <p>敬愛的${HospName}夥伴您好：</p>
          <p>預約貴局轄內醫療院所之民眾於${StartDate}-${EndDate}期間使用衛生福利部「幼兒專責醫師媒合平台」之申請案報表如下，
             請至「幼兒專責醫師媒合平台」（路徑：衛生福利部官網-宣傳資料-幼兒專責醫師媒合平台）了解個案狀況，謝謝您！</p>
          
          <br>
          <p>一、申請預約加入貴轄合約醫療機構接受幼兒專責醫師照護服務案件：</p>
          ${AppointmentListContentHTML}
          <br>
          <p>二、預約媒合成功案件：</p>
          ${SuccessListContentHTML}
          <br>
          <p>三、預約媒合中案件：（系統將持續依民眾選填志願序媒合）：</p>
          ${PenddingListContentHTML}
          <br>
          <p>四、比對民眾申請預約媒合醫療機構與實際被收案院所不一致之案件：</p>
          ${StoppedListContentHTML}

          <br>
          <p>如有疑問，請洽系統客服人員或「優化兒童醫療照護計畫協調管理中心」窗口（聯絡資訊詳見「幼兒專責醫師媒合平台」首頁）。</p>
          <p><strong style="font-weight:bolder;">提醒：此信件為系統自動發送，請勿直接回覆<strong></p>
          <p>感謝您為幼兒專責醫師制度計畫的付出，
             祝您平安順心<br>
             幼兒專責醫師制度計畫管理團隊 敬上</p>
        `;
        break;
    }
    return { subject, html };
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
      throw new BadRequestException('Email驗證碼無效或已過期');
    }

    const now = new Date();
    const createdAt = log.CreatedAt;

    // 檢查是否超過 10 分鐘
    const diff = (now.getTime() - createdAt.getTime()) / 1000 / 60; // 時間差（分鐘）
    if (diff > 10) {
      throw new BadRequestException('Email驗證碼已過期');
    }
  }

  // 檢查驗證碼是否在有效期內
  async validatePhoneVerificationCode(
    phonenumber: string,
    verificationCode: string,
  ): Promise<void> {
    const log = await this.phoneverificationCodeLogRepository.findOne({
      where: {
        PhoneNumber: phonenumber,
        VerificationCode: verificationCode,
        IsValid: true,
      },
      order: {
        CreatedAt: 'DESC', // 按照最新的記錄進行檢查
      },
    });

    if (!log) {
      throw new BadRequestException('手機驗證碼無效或已過期');
    }

    const now = new Date();
    const createdAt = log.CreatedAt;

    // 檢查是否超過 10 分鐘
    const diff = (now.getTime() - createdAt.getTime()) / 1000 / 60; // 時間差（分鐘）
    if (diff > 10) {
      throw new BadRequestException('手機驗證碼已過期');
    }
  }

  async findApplyJoinContactBirthDate(
    email: string,
    kidsBD: Date,
    parity: string,
    parity_num?: number,
  ): Promise<ApplyJoinContact | undefined> {
    const whereCondition: any = {
      ContacteMail: email,
      KidsBD: kidsBD,
      parity: parity,
      parity_num: parity_num,
    };

    return this.applyJoinContactRepository.findOne({
      where: whereCondition,
    });
  }

  async findApplyJoinContactBornDate(
    email: string,
    childBrDt: Date,
  ): Promise<ApplyJoinContact | undefined> {
    return this.applyJoinContactRepository.findOne({
      where: { ContacteMail: email, ChildBrDt: childBrDt },
    });
  }

  async findApplyJoinContactByBirthDate(
    minCreateDT: Date,
    email: string,
    kidsBD: Date,
    parity: string,
    parity_num?: number,    
  ): Promise<ApplyJoinContact[]> {
      return this.applyJoinContactRepository.findBy({
          ContacteMail: email,
          KidsBD: kidsBD,
          parity: parity,
          parity_num: parity_num,
          CreateDT: MoreThan(minCreateDT),
      });
  }

  async findApplyJoinContactByBornDate(
    minCreateDT: Date,
    email: string,
    childBrDt: Date,
  ): Promise<ApplyJoinContact[]> {
      return this.applyJoinContactRepository.findBy({
          ContacteMail: email,
          ChildBrDt: childBrDt,
          CreateDT: MoreThan(minCreateDT),
      });
  }


  // 民眾申請儲存資料到 ApplyJoinContact
  async saveApplyJoinContact(
    data: any,
  ): Promise<{ ContacCaseNO: string; CaseVerifyCode: string }> {

    // 生成 ContacCaseNO 和 CaseVerifyCode
    const contacCaseNO = await this.generateContacCaseNO();
    const caseVerifyCode = data.CaseVerifyCode
      ? data.CaseVerifyCode.substring(0, 6)
      : this.generateVerificationCode(); // 確保不超過6個字元//this.generateVerificationCode();

    // 格式化日期：確保儲存日期為 `YYYY-MM-DD` 格式
    const formattedKidsBD = data.isborn
      ? this.formatDateToYyyyMmDd(new Date(data.childBirthDate))
      : ''; // 如果未出生，儲存空值

    // 確保傳入資料的完整性
    const completeData: any = {
      ...data,
      ContacCaseNO: contacCaseNO,
      CaseVerifyCode: caseVerifyCode,

      Relation: data.contactRelation, //聯絡人關係
      ContactName: data.contactName?.trim() || '', //聯絡人姓名
      Nationality: data.momNationality, //媽媽身分證國籍
      MomIdno: data.momIdno, //媽媽身分證字號
      ContactTel: data.contactTel?.trim() || '', //聯絡人手機
      ContacteMail: data.contactEmail, //聯絡人信箱
      isborn: data.isborn, //是否出生
      OldCaseId: data.OldCaseId || null, // 使用空值合併運算符
      ChildName: data.isborn ? data.childName : '', // 預設幼兒姓名
      ChildIdno: data.isborn ? data.childId : '', // 預設幼兒身分證號碼
      KidsBD: data.isborn ? new Date(formattedKidsBD) : null, // 預設幼兒出生日期
      ChildBrDt: !data.isborn ? data.childBornDate : null, // 預產期
      ContactIdno: data.ContactIdno, //聯絡人身份證字號
      parity: data.isborn ? data.parity : null, // 預設是否為多胞胎
      parity_num: data.isborn ? data.parity_num : null, // 預設同胎次序
      ChildSex: data.isborn ? data.childSex : null, // 預設幼兒性別 
      LivingCityCode: data.livingCityCode?.trim() || '',
      LivingAreaCode: data.livingAreaCode?.trim() || '',
      LivingAdress: data.livingAdress?.trim() || '',
      LivingAdressZip: data.livingAdressZip?.trim() || '',
      ContactStatus: data.contactStatus ? data.contactStatus : '1', // 媒合狀態 ContactStatus
      RegCityCode: data.isborn ? (data.regCityCode?.trim() || '') : '',
      RegAreaCode: data.isborn ? (data.regAreaCode?.trim() || '') : '',
      RegAddress: data.isborn ? (data.regAddress?.trim() || '') : '',
      kid_no_census: data.kid_no_census, //未完成戶籍登記
      CreateDT: new Date(),
      caseType: data.OldCaseId ? '2' : '1', //新案申請給'1'，舊案變更給'2'
    };

    // 使用 CityAreaService 取得郵遞區號
    const zipCode = await this.cityAreaService.getZipCodeByCityAndArea(
      data.livingAreaCode
    );
    completeData.LivingAdressZip = zipCode;

    const existingRecord = await this.applyJoinContactRepository.findOneBy({
      ContacCaseNO: completeData.ContacCaseNO,
    });

    let applyJoinContactId: number;

    if (existingRecord) {
      // 更新資料
      await this.applyJoinContactRepository.update(
        existingRecord.Sno,
        completeData,
      );
      applyJoinContactId = existingRecord.Sno;
    } else {
      // 插入新資料
      const result = await this.applyJoinContactRepository.save(completeData);
      applyJoinContactId = result.Sno;
    }

    // 儲存優先序資料
    const plans = [
      {
        cityCode: data.plan1CityCode,
        areaCode: data.plan1AreaCode,
        kidsHopsCode: data.plan1kidsHopsCode,
        kidsHospName: data.plan1kidsHopsName,
        docCode: data.plan1DocCode,
        docName: data.plan1DocName,
      },
      {
        cityCode: data.plan2CityCode,
        areaCode: data.plan2AreaCode,
        kidsHopsCode: data.plan2kidsHopsCode,
        kidsHospName: data.plan2kidsHopsName,
        docCode: data.plan2DocCode,
        docName: data.plan2DocName,
      },
      {
        cityCode: data.plan3CityCode,
        areaCode: data.plan3AreaCode,
        kidsHopsCode: data.plan3kidsHopsCode,
        kidsHospName: data.plan3kidsHopsName,
        docCode: data.plan3DocCode,
        docName: data.plan3DocName,
      },
    ];

    for (let i = 0; i < plans.length; i++) {
      const plan = plans[i];

      // 檢查必要欄位，如果 kidsHopsCode 為空則跳過
      if (!plan.kidsHopsCode) {
        continue;
      }

      // 儲存 PriorityList
      const priorityListData: Partial<PriorityList> = {
        VERSION: 1,
        CREATED_BY: 1,  //由民眾端寫入都帶入1使用者
        DATE_CREATED: new Date(),
        LAST_UPDATED_BY: 1,  //由民眾端寫入都帶入1使用者
        LAST_UPDATED: new Date(),
        APPLY_JOIN_CONTACT_ID: applyJoinContactId,
        KIDS_HOPS_CODE: plan.kidsHopsCode,
        KIDS_HOPS_NAME: plan.kidsHospName,
        KIDS_DOCTOR_CODE: plan.docCode,
        KIDS_DOCTOR_NAME: plan.docName,
        SEQ: i + 1, // Plan 的順序 (1, 2, 3)
      };

      //await this.priorityListRepository.save(priorityListData);
      const savedPriorityList = await this.priorityListRepository.save(priorityListData);



      // 儲存 CASE_ACCEPT_LIST
      const caseAcceptListData: Partial<CaseAcceptList> = {
        VERSION: 1,
        CREATED_BY: 1,
        DATE_CREATED: new Date(),
        LAST_UPDATED_BY: 1,
        LAST_UPDATED: new Date(),
        APPLY_JOIN_CONTACT_ID: applyJoinContactId,
        PRIORITY_LIST_ID: savedPriorityList.PRIORITY_LIST_ID,
        STATUS: (i === 0) ? '1' : '', //收案狀態 CASE_ACCEPT_LIST_STATUS
        STATUS_OTHER: null,
        CREATED_BY_HEALTH: false,
      };

      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const savedcaseAcceptListData = await this.caseAcceptListRepository.save(caseAcceptListData);
    }

    // 回傳 ContacCaseNO 和 CaseVerifyCode
    return { ContacCaseNO: contacCaseNO, CaseVerifyCode: caseVerifyCode };
  }

  // 民眾變更儲存資料到 ApplyJoinContact
  async changeApplyJoinContact(
    data: any,
  ): Promise<{ ContacCaseNO: string; CaseVerifyCode: string }> {
    const contacCaseNO = data.ContacCaseNO;
    const caseVerifyCode = data.CaseVerifyCode;

    // 確保傳入資料的完整性
    const completeData: any = {
      ModifyDT: new Date(),
      caseType: "1",  //新案申請
    };

    const existingRecord = await this.applyJoinContactRepository.findOneBy({
      ContacCaseNO: contacCaseNO
    });

    let applyJoinContactId: number;

    if (existingRecord) {
      // 更新資料
      await this.applyJoinContactRepository.update(
        existingRecord.Sno,
        completeData,
      );
      applyJoinContactId = existingRecord.Sno;
    }

    const plans = [
      {
        PriorityListId: data.plan1PriorityListId,
        cityCode: data.plan1CityCode,
        areaCode: data.plan1AreaCode,
        kidsHopsCode: data.plan1kidsHopsCode,
        kidsHospName: data.plan1kidsHopsName,
        docCode: data.plan1DocCode,
        docName: data.plan1DocName,
      },
      {
        PriorityListId: data.plan2PriorityListId,
        cityCode: data.plan2CityCode,
        areaCode: data.plan2AreaCode,
        kidsHopsCode: data.plan2kidsHopsCode,
        kidsHospName: data.plan2kidsHopsName,
        docCode: data.plan2DocCode,
        docName: data.plan2DocName,
      },
      {
        PriorityListId: data.plan3PriorityListId,
        cityCode: data.plan3CityCode,
        areaCode: data.plan3AreaCode,
        kidsHopsCode: data.plan3kidsHopsCode,
        kidsHospName: data.plan3kidsHopsName,
        docCode: data.plan3DocCode,
        docName: data.plan3DocName,
      },
    ];

    for (let i = 0; i < plans.length; i++) {
      const plan = plans[i];

      // 檢查必要欄位，如果 kidsHopsCode 為空則跳過
      if (!plan.kidsHopsCode) {
        continue;
      }

      const updateData = {
        LAST_UPDATED_BY: 1,
        LAST_UPDATED: new Date(),
        KIDS_HOPS_CODE: plan.kidsHopsCode,
        KIDS_HOPS_NAME: plan.kidsHospName,
        KIDS_DOCTOR_CODE: plan.docCode,
        KIDS_DOCTOR_NAME: plan.docName,
      };
  
      if (plan.PriorityListId) {
        // 如果有 PriorityListId，執行更新
        await this.priorityListRepository.update(
          { 
            PRIORITY_LIST_ID: plan.PriorityListId, 
            APPLY_JOIN_CONTACT_ID: applyJoinContactId 
          },
          updateData
        );
      } else {
        // 如果沒有 PriorityListId，執行新增
        const newPriorityList = {
          ...updateData,
          CREATED_BY: 1,
          DATE_CREATED: new Date(),
          LAST_UPDATED_BY: 1,
          LAST_UPDATED: new Date(),
          APPLY_JOIN_CONTACT_ID: applyJoinContactId,
          SEQ: i + 1, // 設定志願序
        };
        
        const savedPriorityList = await this.priorityListRepository.save(newPriorityList);
  
        // 新增對應的 CASE_ACCEPT_LIST
        const caseAcceptList = {
          VERSION: 1,
          CREATED_BY: 1,
          DATE_CREATED: new Date(),
          LAST_UPDATED_BY: 1,
          LAST_UPDATED: new Date(),
          APPLY_JOIN_CONTACT_ID: applyJoinContactId,
          PRIORITY_LIST_ID: savedPriorityList.PRIORITY_LIST_ID,
          STATUS: '', // 初始狀態為空
          STATUS_OTHER: null,
          CREATED_BY_HEALTH: false,
        };
        
        await this.caseAcceptListRepository.save(caseAcceptList);
      }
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
