import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { KidsCaseBase } from './kids-case-base.entity';
import { DoctorJobRules } from './doctorJobRules.entity';
import { FormsHead } from '../old_db/entity/formshead.entity';
import { ModuleFile } from '../Module_File/Module_File.entiry';
import { ModuleImage } from '../Module_Image/Module_Image.entity';
import { Childs } from '../childs/childs.entity'
import { ChildQuestion } from '../ChildQuestion/ChildQuestion.entity';
import { HomeCare } from '../HomeCare/HomeCare.entity'
import { QuestionMatch } from '../QuestionMatch/QuestionMatch.entity'
import { extname } from 'path';
import * as dayjs from 'dayjs';
import * as fs from 'fs';
import * as path from 'path';



@Injectable()
export class KidsCaseBaseService {
  private readonly filePath: string;
  private readonly visitTemplatePath: string;
  private readonly visitformPath: string;
  private readonly referralTemplatePath: string;
  private readonly referralFormPath: string;
  private readonly mgmtTemplatePath: string;
  private readonly mgmtFormPath: string;
  private readonly healthFormPath: string;


  constructor(
    @InjectRepository(KidsCaseBase)
    private kidsCaseBaseRepository: Repository<KidsCaseBase>,
    @InjectRepository(DoctorJobRules)
    private doctorJobRulesRepository: Repository<DoctorJobRules>,
    @InjectRepository(FormsHead)
    private formsHeadRepository: Repository<FormsHead>,
    @InjectRepository(ModuleFile)
    private moduleFileRepository: Repository<ModuleFile>,
    @InjectRepository(ModuleImage)
    private moduleImageRepository: Repository<ModuleImage>,
    @InjectRepository(Childs)
    private childsRepository: Repository<Childs>,
    @InjectRepository(ChildQuestion)
    private childQuestionRepository: Repository<ChildQuestion>,
    @InjectRepository(HomeCare)
    private homeCareRepository: Repository<HomeCare>,
    @InjectRepository(QuestionMatch)
    private questionMatchRepository: Repository<QuestionMatch>
  ) {
    this.filePath = path.join(__dirname, '../../testdata/cases.json');
    this.visitTemplatePath = path.join(__dirname, '../../testdata/visit_template.json');
    this.visitformPath = path.join(__dirname, '../../testdata/visit_form.json');
    this.referralTemplatePath = path.join(__dirname, '../../testdata/referral_template.json');
    this.referralFormPath = path.join(__dirname, '../../testdata/referral_form.json');
    this.mgmtTemplatePath = path.join(__dirname, '../../testdata/mgmt_template.json');
    this.mgmtFormPath = path.join(__dirname, '../../testdata/mgmt_form.json');
    this.healthFormPath = path.join(__dirname, '../../testdata/health_form.json');
  }

  //#region 幼兒個案
  async updateCaseInfo(dataList: any[]): Promise<string> {

    // 使用批次操作來處理多筆資料
    for (const data of dataList) {
      // 確保每筆資料的完整性
      if (Array.isArray(data.Types_Sub)) {
        data.Types_Sub = data.Types_Sub.join(',');
      }

      // 檢查是否已有此記錄
      let existingRecord: any;
      let itemId: string;

      // 過濾掉不存在的欄位
      const entitykids = this.kidsCaseBaseRepository.metadata.columns.map(col => col.propertyName);
      const cleanCaseData = Object.keys(data)
        .filter(key => entitykids.includes(key))
        .reduce((obj, key) => {
          obj[key] = data[key];
          return obj;
        }, {});

      if (data.CaseID) {
        existingRecord = await this.kidsCaseBaseRepository.findOne({
          where: {
            ID: data.CaseID,
          },
        });
      } else {
        existingRecord = '';
      }

      if (existingRecord) {
        // 資料[變更]
        await this.kidsCaseBaseRepository.update(existingRecord.ID, cleanCaseData);
        itemId = existingRecord.ID; // 使用已存在的記錄 ID 作為 ItemID
      } else {
        // 資料[新增]
        const newRecord = await this.kidsCaseBaseRepository.save(data);
        itemId = newRecord.ID; // 新增後的記錄 ID 作為 ItemID
      }

      // 更新 Child 資料
      if (existingRecord.ID) {
        // 過濾掉不存在的欄位
        const entityChild = this.childsRepository.metadata.columns.map(col => col.propertyName);
        const cleanChildData: any = Object.keys(data)
          .filter(key => entityChild.includes(key))
          .reduce((obj, key) => {
            obj[key] = data[key];
            return obj;
          }, {});


        const childsinfo = await this.childsRepository.findOne({ where: { PrincipalID: existingRecord.ID }, });

        if (childsinfo) {
          // 資料[變更]
          await this.childsRepository.update(childsinfo.ID, cleanChildData);

        } else {
          // 資料[新增]
          cleanChildData.PrincipalID = existingRecord.ID;
          cleanChildData.CreateDate = new Date();
          await this.childsRepository.save(cleanChildData);
        }
      }


      // 舊通知函刪除
      if (data.oldRefFileID) {
        const ResponseImage = await this.moduleImageRepository.findOneBy({ ID: data.oldRefFileID });
        if (ResponseImage) {
          await this.moduleImageRepository.delete({ ID: data.oldRefFileID });
        }

        const ResponseFile = await this.moduleFileRepository.findOneBy({ ID: data.oldRefFileID });
        if (ResponseFile) {
          await this.moduleFileRepository.delete({ ID: data.oldRefFileID });
        }
      }

      // 舊簽名檔刪除
      if (data.oldSigFileID) {
        const Response = await this.moduleImageRepository.findOneBy({ ID: data.oldSigFileID });
        if (Response) {
          await this.moduleImageRepository.delete({ ID: data.oldSigFileID });
        }
      }

      // 判斷是否有 ReferralFile，並根據副檔名存入 Module_File 或 Module_Image
      if (data.RefFileName) {
        const fileExtension = extname(data.RefFileName).toLowerCase();

        if (['.png', '.jpg', '.jpeg', '.gif', '.bmp'].includes(fileExtension)) {
          // 圖片檔案存入 Module_Image
          const imageRecord = this.moduleImageRepository.create({
            ItemID: itemId, // 帶入正確的 ItemID
            ImageDescription: data.RefDescription,
            ImageName: data.RefFileName,
            WebControlID: data.WebControlID,
            CreateDate: new Date(),
            Sort: data.RefSort
          });
          await this.moduleImageRepository.save(imageRecord);
        }

        if (['.pdf'].includes(fileExtension)) {
          // PDF 檔案存入 Module_File
          const fileRecord = this.moduleFileRepository.create({
            ItemID: itemId, // 帶入正確的 ItemID
            FileDescription: data.RefDescription,
            FileName: data.RefFileName,
            WebControlID: data.WebControlID,
            CreateDate: new Date(),
            Sort: data.RefSort
          });
          await this.moduleFileRepository.save(fileRecord);
        }
      }

      if (data.SigFileName) {
        const fileExtension = extname(data.SigFileName).toLowerCase();

        if (['.png'].includes(fileExtension)) {
          // 圖片檔案存入 Module_Image
          const imageRecord = this.moduleImageRepository.create({
            ItemID: itemId,
            ImageDescription: data.SigDescription,
            ImageName: data.SigFileName,
            WebControlID: data.WebControlID,
            CreateDate: new Date(),
            Sort: data.SigSort
          });
          await this.moduleImageRepository.save(imageRecord);
        }
      }

    }

    return '更新成功';
  }

  async updateChildInfo(dataList: any[]): Promise<string> {
    // 使用批次操作來處理多筆資料
    for (const data of dataList) {

      const childsinfo = await this.childsRepository.findOne({ where: { ID: data.ChildID }, });

      // 過濾掉不存在的欄位
      const entitychild = this.childsRepository.metadata.columns.map(col => col.propertyName);
      const cleanChildData = Object.keys(data)
        .filter(key => entitychild.includes(key))
        .reduce((obj, key) => {
          obj[key] = data[key];
          return obj;
        }, {});

      if (childsinfo) {
        // 資料[變更]
        await this.childsRepository.update(childsinfo.ID, cleanChildData);
      }
    }
    return '更新成功';
  }

  async deleteCaseData(CaseID: string): Promise<boolean> {
    try {
      const deleteByCaseID = (filePath: string): void => {
        if (!fs.existsSync(filePath)) return;

        const content = fs.readFileSync(filePath, 'utf8');
        if (!content.trim()) return;

        const list = JSON.parse(content);
        const newList = list.filter((item: any) => item.CaseID !== CaseID);
        fs.writeFileSync(filePath, JSON.stringify(newList, null, 2), 'utf8');
      };

      // 刪除三個檔案中對應 CaseID 的資料
      deleteByCaseID(this.filePath);
      deleteByCaseID(this.visitformPath);
      deleteByCaseID(this.referralFormPath);

      return true;
    } catch (err) {
      console.error('❌ 刪除資料失敗:', err);
      return false;
    }
  }

  // async searchCaseData(searchParams: any): Promise<any> {
  //   if (!fs.existsSync(this.filePath)) {
  //     return false;
  //   }

  //   const fileData = fs.readFileSync(this.filePath, 'utf8');
  //   const caseList = JSON.parse(fileData);

  //   // 前端傳入資料
  //   const inputBirthDay = searchParams.BirthDay ? dayjs(searchParams.BirthDay).format('YYYY-MM-DD') : null;
  //   const getCaseStart = searchParams.getCase_sdate ? dayjs(searchParams.getCase_sdate).startOf('day') : null;
  //   const getCaseEnd = searchParams.getCase_edate ? dayjs(searchParams.getCase_edate).endOf('day') : null;
  //   const inputIdno = searchParams.ChildIdno ?? null;
  //   const inputCaseID = searchParams.CaseID ?? null;
  //   const inputAccount = searchParams.AcceptDocAccount ?? null;
  //   const inputHospCode = searchParams.AcceptHostpCityCode ?? null;
  //   const inputHospCity = searchParams.AcceptHospCode ?? null;
  //   const inputcaseTracking = searchParams.caseTracking ?? null;
  //   const inputreviewStatus = searchParams.reviewStatus ?? null;
  //   // 前端已改為單選，保證不是陣列
  //   const inputCaseType = searchParams.CaseType ?? null;

  //   // ✅ 全部條件都空值時，直接回傳所有資料
  //   const isEmptySearch = Object.values(searchParams).every(value => {
  //     if (Array.isArray(value)) {
  //       return value.length === 0;
  //     }
  //     return value === null || value === undefined || value === '';
  //   });

  //   if (isEmptySearch) {
  //     return caseList;
  //   }

  //   // ✅ 否則進行篩選比對
  //   const matchedCases = caseList.filter((caseItem: any) => {
  //     // AcceptDocAccount 比對
  //     if (inputAccount && caseItem.AcceptDocAccount !== inputAccount) {
  //       return false;
  //     }

  //     // AcceptHostpCityCode 比對
  //     if (inputHospCode && caseItem.AcceptHostpCityCode !== inputHospCode) {
  //       return false;
  //     }

  //     // AcceptHospCode 比對
  //     if (inputHospCity && caseItem.AcceptHospCode !== inputHospCity) {
  //       return false;
  //     }

  //     // CaseID比對
  //     if (inputCaseID && caseItem.CaseID !== inputCaseID) {
  //       return false;
  //     }

  //     // 身分證查詢
  //     if (inputIdno) {
  //       const idMatch =
  //         caseItem.ChildIdno === inputIdno ||
  //         caseItem.ContactIdno === inputIdno ||
  //         caseItem.MotherIdno === inputIdno ||
  //         caseItem.FatherIdno === inputIdno;

  //       if (!idMatch) {
  //         return false;
  //       }
  //     }

  //     // 個案狀態（結案狀態）
  //     if (inputreviewStatus) {
  //       if (inputreviewStatus === '1') {
  //         if (caseItem.CaseEndDate) {
  //           return false;
  //         }
  //       } else if (inputreviewStatus === '2') {
  //         if (!caseItem.CaseEndDate) {
  //           return false;
  //         }
  //       }
  //     }


  //     // 收案類型（單選，直接比對）
  //     if (inputCaseType && caseItem.CaseType !== inputCaseType) {
  //       return false;
  //     }

  //     // 出生日期比對
  //     if (inputBirthDay) {
  //       const caseBirthDay = dayjs(caseItem.BirthDay).format('YYYY-MM-DD');
  //       if (caseBirthDay !== inputBirthDay) {
  //         return false;
  //       }
  //     }

  //     // 收案日期區間比對
  //     const caseDate = dayjs(caseItem.getCaseDate);
  //     if (getCaseStart && getCaseEnd) {
  //       if (
  //         !caseDate.isValid() ||
  //         caseDate.isBefore(getCaseStart) ||
  //         caseDate.isAfter(getCaseEnd)
  //       ) {
  //         return false;
  //       }
  //     } else if (getCaseStart) {
  //       if (!caseDate.isValid() || caseDate.isBefore(getCaseStart)) {
  //         return false;
  //       }
  //     } else if (getCaseEnd) {
  //       if (!caseDate.isValid() || caseDate.isAfter(getCaseEnd)) {
  //         return false;
  //       }
  //     }

  //     // 追蹤管理事項（單選，直接比對）
  //     if (inputcaseTracking) {
  //       switch (inputcaseTracking) {
  //         case '1': {
  //           // 查詢幼兒超過三歲未結案
  //           const birthDay = caseItem.BirthDay ? dayjs(caseItem.BirthDay) : null;
  //           const now = dayjs();
  //           const age = birthDay ? now.diff(birthDay, 'year', true) : null;
  //           if (!(age !== null && age >= 3 && (!caseItem.CaseEndDate || caseItem.CaseEndDate === ''))) {
  //             return false;
  //           }
  //           break;
  //         }
  //         case '2': {
  //           // 收案滿月幼兒身分證仍為空白
  //           const birthDay = caseItem.BirthDay ? dayjs(caseItem.BirthDay) : null;
  //           const now = dayjs();
  //           const ageInMonths = birthDay ? now.diff(birthDay, 'month', true) : null;
  //           if (!(ageInMonths !== null && ageInMonths >= 1 && (!caseItem.ChildIdno || caseItem.ChildIdno === ''))) {
  //             return false;
  //           }
  //           break;
  //         }
  //         case '3': {
  //           // 收案滿3個月尚未新增紀錄(個案管理紀錄)
  //           const mgmtFormList: any[] = fs.existsSync(this.mgmtFormPath)
  //             ? JSON.parse(fs.readFileSync(this.mgmtFormPath, 'utf8'))
  //             : [];
  //           const hasMgmtRecord = mgmtFormList.some((mgmtItem: any) => mgmtItem.CaseID === caseItem.CaseID);
  //           const getCaseDate = caseItem.getCaseDate ? dayjs(caseItem.getCaseDate) : null;
  //           const now = dayjs();
  //           const isOver3Months = getCaseDate && now.diff(getCaseDate, 'month', true) >= 3;
  //           if (!(isOver3Months && !hasMgmtRecord)) {
  //             return false;
  //           }
  //           break;
  //         }
  //         case '4': {
  //           // 距離上次紀錄已超過3個月(個案管理紀錄)
  //           const mgmtFormList: any[] = fs.existsSync(this.mgmtFormPath)
  //             ? JSON.parse(fs.readFileSync(this.mgmtFormPath, 'utf8'))
  //             : [];
  //           const mgmtCase = mgmtFormList.find((mgmtItem: any) => mgmtItem.CaseID === caseItem.CaseID);
  //           if (mgmtCase && Array.isArray(mgmtCase.mgmt_form) && mgmtCase.mgmt_form.length > 0) {
  //             // 找出所有管理日期
  //             const mgmtDates = mgmtCase.mgmt_form
  //               .map((form: any) => {
  //                 if (Array.isArray(form.mgmt_items)) {
  //                   const dateItem = form.mgmt_items.find((item: any) => item.title === '管理日期');
  //                   if (dateItem && Array.isArray(dateItem.contain) && dateItem.contain.length > 0) {
  //                     const dateStr = dateItem.contain[0].date;
  //                     return dateStr ? dayjs(dateStr) : null;
  //                   }
  //                 }
  //                 return null;
  //               })
  //               .filter((d: any) => d && d.isValid());
  //             if (mgmtDates.length > 0) {
  //               const latestMgmtDate = mgmtDates.reduce((a: any, b: any) => (a.isAfter(b) ? a : b));
  //               const now = dayjs();
  //               if (now.diff(latestMgmtDate, 'month', true) <= 3) {
  //                 return false;
  //               }
  //             } else {
  //               // 沒有管理日期視為沒有紀錄，不算超過3個月
  //               return false;
  //             }
  //           } else {
  //             // 沒有任何管理紀錄，不算超過3個月
  //             return false;
  //           }
  //           break;
  //         }
  //         case '5': {
  //           // 年齡已滿6個月尚未轉介(牙齒塗氟)
  //           const birthDay = caseItem.BirthDay ? dayjs(caseItem.BirthDay) : null;
  //           const now = dayjs();
  //           const ageInMonths = birthDay ? now.diff(birthDay, 'month', true) : null;

  //           // 取得該個案的轉介紀錄
  //           let hasFluorideReferral = false;
  //           if (fs.existsSync(this.referralFormPath)) {
  //             const referralList: any[] = JSON.parse(fs.readFileSync(this.referralFormPath, 'utf8'));
  //             // 找出該個案的所有轉介單
  //             const caseReferrals = referralList.filter((r: any) => r.CaseID === caseItem.CaseID);
  //             // 檢查是否有牙齒塗氟的轉介紀錄
  //             hasFluorideReferral = caseReferrals.some((ref: any) => {
  //               if (Array.isArray(ref.referralForm)) {
  //                 return ref.referralForm.some((form: any) => {
  //                   if (Array.isArray(form.referral_items)) {
  //                     return form.referral_items.some((item: any) => {
  //                       // 判斷 title 陣列裡有 "牙齒塗氟"
  //                       const hasTitle = Array.isArray(item.title) && item.title.some((t: any) => t.text === '牙齒塗氟');
  //                       // 判斷 date 欄位有值
  //                       const hasDate = Array.isArray(item.date) && item.date.some((d: any) => d && d !== '');
  //                       return hasTitle && hasDate;
  //                     });
  //                   }
  //                   return false;
  //                 });
  //               }
  //               return false;
  //             });
  //           }

  //           if (!(ageInMonths !== null && ageInMonths >= 6 && !hasFluorideReferral)) {
  //             return false;
  //           }
  //           break;
  //         }
  //         case '6': {
  //           // 距離上次轉介已滿6個月(牙齒塗氟)
  //           let latestFluorideDate: dayjs.Dayjs | null = null;

  //           if (fs.existsSync(this.referralFormPath)) {
  //             const referralList: any[] = JSON.parse(fs.readFileSync(this.referralFormPath, 'utf8'));
  //             const caseReferrals = referralList.filter((r: any) => r.CaseID === caseItem.CaseID);

  //             // 收集所有牙齒塗氟的日期
  //             const fluorideDates: dayjs.Dayjs[] = [];
  //             caseReferrals.forEach((ref: any) => {
  //               if (Array.isArray(ref.referralForm)) {
  //                 ref.referralForm.forEach((form: any) => {
  //                   if (Array.isArray(form.referral_items)) {
  //                     form.referral_items.forEach((item: any) => {
  //                       const hasTitle = Array.isArray(item.title) && item.title.some((t: any) => t.text === '牙齒塗氟');
  //                       if (hasTitle && Array.isArray(item.date)) {
  //                         item.date.forEach((d: any) => {
  //                           if (d && d !== '') {
  //                             const dateObj = dayjs(d);
  //                             if (dateObj.isValid()) {
  //                               fluorideDates.push(dateObj);
  //                             }
  //                           }
  //                         });
  //                       }
  //                     });
  //                   }
  //                 });
  //               }
  //             });

  //             if (fluorideDates.length > 0) {
  //               // 取最新一筆
  //               latestFluorideDate = fluorideDates.reduce((a, b) => (a.isAfter(b) ? a : b));
  //             }
  //           }

  //           if (!latestFluorideDate) {
  //             // 沒有任何牙齒塗氟轉介紀錄，不算超過6個月
  //             return false;
  //           }

  //           const now = dayjs();
  //           const monthsSinceLast = now.diff(latestFluorideDate, 'month', true);

  //           if (monthsSinceLast < 6) {
  //             // 未滿6個月
  //             return false;
  //           }
  //           break;
  //         }
  //         case '7': {
  //           // 預防保健於兩周後將逾期個案
  //           break;
  //         }
  //         case '8': {
  //           // 審查不通過
  //           break;
  //         }
  //         default: {
  //           if (caseItem.caseTracking !== inputcaseTracking) {
  //             return false;
  //           }
  //         }
  //       }
  //     }

  //     return true;
  //   });

  //   return matchedCases;
  // }

  async searchCaseData(searchParams: any) {
    const query = this.formsHeadRepository
      .createQueryBuilder('formshead')
      .leftJoin(
        'HospitalOrgan',
        'hosporgan',
        'hosporgan.OrganSno = formshead.MID',
      )
      .leftJoin(
        'ACCOUNT',
        'account',
        'account.ACCOUNT_ID = formshead.OwnerID',
      )
      .leftJoin(
        'Childs',
        'child',
        'child.PrincipalID = formshead.ID',
      )
      .leftJoin(
        'CODE_DTL',
        'review',
        'formshead.Review = review.CODE_NO AND review.CODE_ID = :codeId',
        {
          codeId: 'REVIEW_STATUS',
        },
      )
      .leftJoin(
        'CityArea',
        'city',
        'city.AreaCode = hosporgan.OrganCityCode',
      )
      .select([
        'formshead.ID AS CaseID ',
        'formshead.Types AS CaseType ',
        'formshead.Name AS KidsName ',
        'formshead.BirthDay AS BirthDay ',
        'formshead.NoId AS noChildIdno ',
        'formshead.ScCode AS ChildIdno ',
        'formshead.MID AS MID ',
        'formshead.Review AS Review ',
        'formshead.ReviewChk1 AS ReviewChk1 ',
        'formshead.ReviewChk2 AS ReviewChk2 ',
        'formshead.ReviewChkOther AS ReviewChkOther ',
        'formshead.ReviewChkOtherText AS ReviewChkOtherText ',
        'formshead.ReviewChk2OtherText AS ReviewChk2OtherText ',

        'city.AreaName AS AcceptHospsCity',
        'hosporgan.OrganName AS AcceptHospsName ',
        'account.C_NAME AS AcceptDocName ',

        'formshead.OwnerID AS OwnerID ',

        'child.ID AS ChildID',
        'child.CaseEndDate AS CaseEndDate',

        'review.CODE_DTL_DESC AS reviewStatusDesc'


      ]);

    const today = new Date().toISOString().slice(0, 10);

    // 醫療院所的縣市
    if (searchParams.City) {
      query.andWhere('formshead.City = :City', {
        City: searchParams.City,
      });
    }

    // 醫療院所
    if (searchParams.MID && Array.isArray(searchParams.MID) && searchParams.MID.length > 0) {
      query.andWhere('formshead.MID IN (:...MID)', {
        MID: searchParams.MID,
      });
    }

    // 醫師
    if (searchParams.OwnerID && Array.isArray(searchParams.OwnerID) && searchParams.OwnerID.length > 0) {
      query.andWhere('formshead.OwnerID IN (:...OwnerID)', {
        OwnerID: searchParams.OwnerID,
      });
    }

    // 幼兒出生日期
    if (searchParams.BirthDay) {
      const birthDateOnly = dayjs(searchParams.BirthDay).format('YYYY-MM-DD');

      query.andWhere('CAST(formshead.BirthDay AS DATE) = :BirthDay', {
        BirthDay: birthDateOnly,
      });
    }

    // 搜尋父母親、監護人或幼兒的身分證字號
    if (searchParams.ChildIdno) {
      query.andWhere(
        '(formshead.MotherScCode = :ChildIdno OR ' +
        'formshead.FatherScCode = :ChildIdno OR ' +
        'formshead.GuardianScCode = :ChildIdno OR ' +
        'formshead.ScCode = :ChildIdno)',
        {
          ChildIdno: searchParams.ChildIdno,
        }
      );
    }

    // 個案狀態
    if (searchParams.closedStatus) {
      if (searchParams.closedStatus === '1') {
        query.andWhere('(child.CaseEndDate IS NULL OR child.CaseEndDate = \'\')');
      } else if (searchParams.closedStatus === '2') {
        query.andWhere('(child.CaseEndDate IS NOT NULL AND child.CaseEndDate != \'\')');
      }
    }

    // 審查狀態
    if (searchParams.reviewStatus) {
      query.andWhere('formshead.Review = :reviewStatus', {
        reviewStatus: searchParams.reviewStatus,
      });
    }



    // 年齡
    if (searchParams.age) {
      const threeYearsAgo = new Date();
      threeYearsAgo.setFullYear(threeYearsAgo.getFullYear() - 3);

      if (searchParams.age === '1') {
        // 查詢未滿3歲
        query.andWhere('formshead.BirthDay > :threeYearsAgo', { threeYearsAgo });
      } else if (searchParams.age === '2') {
        // 查詢已滿3歲
        query.andWhere('formshead.BirthDay <= :threeYearsAgo', { threeYearsAgo });
      }
    }

    // 收案日期區間查詢
    if (searchParams.GetCaseStart && searchParams.GetCaseEnd) {
      // 兩個都有值
      query.andWhere(`
        CAST(formshead.GetCaseDate AS DATE) >= CAST(DATEADD(HOUR, 8, :GetCaseStart) AS DATE) AND
        CAST(formshead.GetCaseDate AS DATE) <= CAST(DATEADD(HOUR, 8, :GetCaseEnd) AS DATE)`,
        {
          GetCaseStart: searchParams.GetCaseStart,
          GetCaseEnd: searchParams.GetCaseEnd
        }
      );
    } else if (!searchParams.GetCaseStart && searchParams.GetCaseEnd) {
      // 只有結束日期
      query.andWhere(`
        CAST(formshead.GetCaseDate AS DATE) <= CAST(DATEADD(HOUR, 8, :GetCaseEnd) AS DATE)`,
        {
          GetCaseEnd: searchParams.GetCaseEnd
        }
      );
    } else if (searchParams.GetCaseStart && !searchParams.GetCaseEnd) {
      // 只有開始日期，結束日期預設今天
      query.andWhere(`
        CAST(formshead.GetCaseDate AS DATE) >= CAST(DATEADD(HOUR, 8, :GetCaseStart) AS DATE) AND
        CAST(formshead.GetCaseDate AS DATE) <= CAST(DATEADD(HOUR, 8, :today) AS DATE)`,
        {
          GetCaseStart: searchParams.GetCaseStart,
          today: today
        }
      );
    }

    // 收案類型
    if (searchParams.CaseType) {
      query.andWhere('formshead.Types = :CaseType', {
        CaseType: searchParams.CaseType,
      });
    }

    // 個案身分別
    if (searchParams.CaseType) {
      if (searchParams.CaseType === '1') {
        query.andWhere('formshead.Types = :CaseType', {
          CaseType: searchParams.CaseType,
        });
      } else {
        if (searchParams.CaseTypeRadio && searchParams.CaseTypeRadio.length > 0) {
          const arr = searchParams.CaseTypeRadio;
          const conditions = arr.map((v: any) => `',' + formshead.Types_Sub + ',' LIKE '%,${v},%'`).join(' OR ');
          query.andWhere(conditions);
        } else {
          query.andWhere('formshead.Types = :CaseType', {
            CaseType: searchParams.CaseType,
          });
        }
      }
    }

    // 1.追蹤管理事項(幼兒超過三歲未結案)
    if (searchParams.caseTracking === '1' || searchParams.caseTracking_b === '1') {
      query.andWhere(`
        DATEADD(YEAR, 3, formshead.BirthDay) < GETDATE() AND (child.CaseEndDate IS NULL OR child.CaseEndDate = '')
      `);
    }

    // 2.追蹤管理事項(收案滿月幼兒身分證仍為空白)
    if (searchParams.caseTracking === '2' || searchParams.caseTracking_b === '2') {
      query.andWhere(`
        DATEADD(MONTH, 1, formshead.GetCaseDate) < GETDATE() AND formshead.NoId = 1
      `);
    }

    // 3.追蹤管理事項(指定收案未滿三歲退出計畫)
    if (searchParams.caseTracking_b === '3') {
      query.andWhere(`
        DATEADD(YEAR, 3, formshead.BirthDay) > child.CaseEndDate AND child.CaseEndReason = '2'
      `);
    }

    // 8.追蹤管理事項(審查不通過)
    if (searchParams.caseTracking === '8') {
      query.andWhere('formshead.Review = :reviewStatus', {
        reviewStatus: '3',
      });
    }

    // 9.追蹤管理事項(父母資料待候補)
    if (searchParams.caseTracking === '9') {
      query.andWhere(`
        formshead.noMotherIdno = 1 OR formshead.noFatherIdno = 1
      `);
    }

    const result = await query.getRawMany();
    return result;
  }

  async getCaseInfo(CaseID: string) {
    const casedata = await this.kidsCaseBaseRepository
      .createQueryBuilder('formshead')
      .leftJoin(
        'HospitalOrgan',
        'hosporgan',
        'hosporgan.OrganSno = formshead.MID',
      )
      .leftJoin(
        'ACCOUNT',
        'account',
        'account.ACCOUNT_ID = formshead.OwnerID',
      )
      .leftJoin(
        'Childs',
        'childs',
        'childs.PrincipalID = formshead.ID',
      )
      .select([
        'formshead.ID AS CaseID',
        'formshead.Name AS KidsName',
        'formshead.BirthDay AS BirthDay',
        'formshead.NoId AS noChildIdno',
        'formshead.ScCode AS ChildIdno',
        'formshead.Sex AS ChildSex',
        'formshead.MultipleBirths AS parity',
        'formshead.Fetus AS parity_num',
        'formshead.GetCaseDate AS getCaseDate',
        'formshead.ContactName AS ContactName',
        'formshead.GuardianScCode AS ContactIdno',
        'formshead.ContactTypes AS Relation',
        'formshead.ContactDirections AS RelationOther',
        'formshead.ContactTel AS ContactTel',
        'formshead.City AS LivingCityCode',
        'formshead.Country AS LivingAreaCode',
        'formshead.ZipCode AS LivingAdressZip',
        'formshead.Address AS LivingAdress',
        'formshead.isFDataSource AS isFDataSource',
        'formshead.noFatherIdno AS noFatherIdno',
        'formshead.FatherName AS FatherName',
        'formshead.FatherScCode AS FatherIdno',
        'formshead.FDirections AS FDirections',
        'formshead.isMDataSource AS isMDataSource',
        'formshead.noMotherIdno AS noMotherIdno',
        'formshead.MotherName AS MotherName',
        'formshead.MotherScCode AS MotherIdno',
        'formshead.MDirections AS MDirections',
        'formshead.TransMedicalInstitutionCode AS TransMedicalInstitutionCode',
        'formshead.TransDoctorName AS TransDoctorName',
        'formshead.Types AS CaseType',
        'formshead.Types_Sub AS CaseTypeRadio',
        'formshead.TypeSub6Group AS CaseSouce6Type',
        'formshead.Review AS Review',
        'formshead.ReviewChk1 AS ReviewChk1',
        'formshead.ReviewChk2 AS ReviewChk2',
        'formshead.ReviewChk2OtherText AS ReviewChk2OtherText',
        'formshead.ReviewChkOther AS ReviewChkOther',
        'formshead.ReviewChkOtherText AS ReviewChkOtherText',
        'formshead.CreateUserName AS CreateUserName',
        'formshead.CreateUserID AS CreateUserID',
        'formshead.CreateDate AS CreateDT',
        'formshead.ModifyUserName AS ModifyUserName',
        'formshead.ModifyUserID AS ModifyUserID',
        'formshead.ModifyDate AS ModifyDT',

        'childs.ID AS ChildID',
        'childs.CaseEndDate AS CaseEndDate',
        'childs.CaseEndReason AS CaseEndReason',
        'childs.CaseEndSummary AS CaseEndSummary',
        'childs.CaseSourceText3 AS CaseSourceText3',
        'childs.CaseSourceText4 AS CaseSourceText4',
        'childs.CaseSourceText6 AS CaseSourceText6',
        'childs.Summary AS Summary',

        'formshead.MID AS MID',
        'hosporgan.OrganName AS AcceptHospsName',

        'formshead.OwnerID AS OwnerID',
        'account.C_NAME AS AcceptDocName',
      ])
      .where('formshead.ID = :CaseID', { CaseID: CaseID });

    const filedata = await this.moduleFileRepository
      .createQueryBuilder('moduleF')
      .select([
        'moduleF.ID AS FileID',
        'moduleF.FileDescription AS FileDescription',
        'moduleF.FileName AS FileName'
      ])
      .where('moduleF.ItemID = :CaseID', { CaseID: CaseID });

    const imagedata = await this.moduleImageRepository
      .createQueryBuilder('moduleI')
      .select([
        'moduleI.ID AS ImageID',
        'moduleI.ImageDescription AS ImageDescription',
        'moduleI.ImageName AS ImageName'
      ])
      .where('moduleI.ItemID = :CaseID', { CaseID: CaseID });

    const CaseResult = await casedata.getRawMany();
    const FileResult = await filedata.getRawMany();
    const ImageResult = await imagedata.getRawMany();

    const CaseInfo = { ...CaseResult[0] };

    if (CaseInfo.CaseTypeRadio) {
      CaseInfo.CaseTypeRadio = CaseInfo.CaseTypeRadio.split(',').map(String);
    }

    if (ImageResult && ImageResult.length > 0) {
      for (const item of ImageResult) {
        if (item.ImageDescription === '線上簽名') {
          CaseInfo.SignatureFileName = item.ImageName;
          CaseInfo.SignatureFileID = item.ImageID;
        } else if (item.ImageDescription === '通知函(新生兒轉介卡)') {
          CaseInfo.ReferralFileName = item.ImageName;
          CaseInfo.ReferralFileID = item.ImageID;
        }
      }
    }

    if (FileResult && FileResult.length > 0) {
      for (const item of FileResult) {
        if (item.FileDescription === '通知函(新生兒轉介卡)') {
          CaseInfo.ReferralFileName = item.FileName;
          CaseInfo.ReferralFileID = item.FileID;
        }
      }
    }

    // console.log(CaseInfo)

    return CaseInfo;
  }

  async checkCaseReceived(searchParams: any) {
    const Case = await this.formsHeadRepository.findOne({
      where: {
        ScCode: searchParams.childIdno,
        BirthDay: searchParams.birthDay,
        NoId: searchParams.noChildIdno
      }
    });

    let result: { message: string, received: boolean };
    if (Case) {
      if (Case.OwnerID === searchParams.doctorid) {
        result = {
          message: '已被醫師收案',
          received: true
        };
      } else {
        if (Case.MID === searchParams.unit_id) {
          result = {
            message: '被同院醫師收案',
            received: true
          };
        } else {
          result = {
            message: '被其他院所醫師收案',
            received: true
          };
        }
      }
    } else {
      result = {
        message: '尚未被醫師收案',
        received: false
      };
    }

    return result;
  }

  // async checkCaseReceived(searchParams: {
  //   noChildIdno: boolean;
  //   childIdno: string;
  //   birthDay: string
  // }): Promise<boolean> {
  //   // 使用 this.filePath，而不是硬編碼路徑
  //   if (!fs.existsSync(this.filePath)) {
  //     return false;
  //   }

  //   const fileData = fs.readFileSync(this.filePath, 'utf8');
  //   const caseList = JSON.parse(fileData);
  //   const inputBirthDay = dayjs(searchParams.birthDay).format('YYYY-MM-DD');

  //   const found = caseList.some((caseItem: any) => {
  //     const caseBirthDay = dayjs(caseItem.BirthDay).format('YYYY-MM-DD');

  //     return (
  //       caseItem.noChildIdno === searchParams.noChildIdno &&
  //       caseItem.ChildIdno === searchParams.childIdno &&
  //       caseBirthDay === inputBirthDay
  //     );
  //   });

  //   return found;
  // }

  async getDocjobList(birthDay: string): Promise<any[]> {
    const rules = await this.doctorJobRulesRepository.find();
    const birth = dayjs(birthDay);
    const today = dayjs();

    const diffY = today.diff(birth, 'year');
    const diffM = today.diff(birth.add(diffY, 'year'), 'month');
    const diffD = today.diff(birth.add(diffY, 'year').add(diffM, 'month'), 'day');

    return rules
      .filter(rule => {
        const minOk =
          diffY > rule.MinYear ||
          (diffY === rule.MinYear && diffM > rule.MinMonth) ||
          (diffY === rule.MinYear && diffM === rule.MinMonth && diffD >= rule.MinDay);

        const maxOk =
          diffY < rule.MaxYear ||
          (diffY === rule.MaxYear && diffM < rule.MaxMonth) ||
          (diffY === rule.MaxYear && diffM === rule.MaxMonth && diffD < rule.MaxDay);

        return minOk && maxOk;
      })
      .map(rule => ({
        type: rule.Type,
        task: rule.Task,
        range: rule.AgeRange
      }));
  }
  //#endregion

  //#region 訪視表
  async getVisitForm(searchParams: any): Promise<any[]> {
    if (!fs.existsSync(this.visitTemplatePath)) {
      return [];
    }

    const fileData = fs.readFileSync(this.visitTemplatePath, 'utf8');
    const caseList = JSON.parse(fileData);

    if (searchParams.mode === 'add') {
      return Array.isArray(caseList) ? caseList : [caseList];
    }
    return Array.isArray(caseList) ? caseList : [caseList];
  }

  async getVisitQuestion(searchParams: any): Promise<any> {
    const childQuestion: any = await this.childQuestionRepository.findOne({
      where: { 
        Types: searchParams.Types 
      }
    });

    if (childQuestion && childQuestion.Question) {
      // 解析問題 JSON，並新增到 childQuestion 物件
      childQuestion.questions = JSON.parse(childQuestion.Question);
    }

    return childQuestion;
  }

  async getVisitList(searchParams: any): Promise<any[]> {
    if (!fs.existsSync(this.visitformPath)) {
      return [];
    }

    const fileData = fs.readFileSync(this.visitformPath, 'utf8');
    const caseList = JSON.parse(fileData);

    if (!searchParams.CaseID) {
      return [];
    }

    // 找出符合 CaseID 的資料
    const matched = caseList.filter((item: any) => item.CaseID === searchParams.CaseID);
    return matched;
  }

  async updateVisitForm(dataList: any[]): Promise<boolean> {
    let caseList: any[] = [];

    // 讀取現有資料
    if (fs.existsSync(this.visitformPath)) {
      const fileData = fs.readFileSync(this.visitformPath, 'utf8');

      if (fileData.trim().length > 0) {
        caseList = JSON.parse(fileData);
      } else {
        caseList = []; // 空檔案初始化為空陣列
      }
    }

    // 🔍 取得目前所有 VisitID 的最大值
    const allVisitIds = caseList
      .flatMap(item => item.visitForm || [])
      .map(v => parseInt(v?.VisitID))
      .filter(id => !isNaN(id));
    let maxVisitId = allVisitIds.length > 0 ? Math.max(...allVisitIds) : 0;

    for (const data of dataList) {
      const caseIndex = caseList.findIndex(item => item.CaseID === data.CaseID);
      const visitIdFromClient = data.VisitID ?? null;

      const newVisitData: any = {
        VisitID: '',
        VisitTitle: data.VisitTitle ?? '',
        VisitDate: data.VisitDate ? dayjs(data.VisitDate).format('YYYY-MM-DD') : '',
        VisitDistance: data.VisitDistance ?? '',
        note: data.note ?? '',
        templateId: data.templateId,
        title: data.title,
        questions: data.questions,
        remarkInfo: data.remarkInfo,
        check_items: data.check_items
      };

      if (caseIndex !== -1) {
        // 該個案存在
        if (!Array.isArray(caseList[caseIndex].visitForm)) {
          caseList[caseIndex].visitForm = [];
        }

        const visitIndex = caseList[caseIndex].visitForm.findIndex(v => v.VisitID === visitIdFromClient);

        if (visitIdFromClient && visitIndex !== -1) {
          // 編輯 → 沿用原本的 VisitID
          newVisitData.VisitID = visitIdFromClient;
          caseList[caseIndex].visitForm[visitIndex] = newVisitData;
        } else {
          // 新增 → 產生新的 VisitID
          newVisitData.VisitID = String(++maxVisitId);
          caseList[caseIndex].visitForm.push(newVisitData);
        }
      } else {
        // 新個案 → 新增 Case 與訪視
        newVisitData.VisitID = String(++maxVisitId); // 修正：新個案也要給 VisitID
        const newEntry = {
          CaseID: data.CaseID,
          ChildIdno: data.ChildIdno ?? '',
          KidsName: data.KidsName ?? '',
          BirthDay: data.BirthDay ?? '',
          visitForm: [newVisitData]
        };
        caseList.push(newEntry);
      }
    }

    // 寫入檔案
    fs.writeFileSync(this.visitformPath, JSON.stringify(caseList, null, 2), 'utf8');
    return true;
  }

  async deleteVisitForm(CaseID: string, VisitID: string): Promise<boolean> {
    let caseList: any[] = [];

    // 讀取現有資料
    if (fs.existsSync(this.visitformPath)) {
      const fileData = fs.readFileSync(this.visitformPath, 'utf8');
      caseList = fileData.trim().length > 0 ? JSON.parse(fileData) : [];
    }

    // 找出對應個案
    const caseIndex = caseList.findIndex(item => item.CaseID === CaseID);
    if (caseIndex === -1) {
      console.warn(`找不到 CaseID: ${CaseID}`);
      return false;
    }

    // 若該個案沒有訪視表單，直接返回
    const visitFormArray = caseList[caseIndex].visitForm;
    if (!Array.isArray(visitFormArray)) {
      console.warn(`CaseID: ${CaseID} 沒有 visitForm`);
      return false;
    }

    // 找出指定 VisitID 的索引
    const visitIndex = visitFormArray.findIndex(v => v.VisitID === VisitID);
    if (visitIndex === -1) {
      console.warn(`找不到 VisitID: ${VisitID} 對應於 CaseID: ${CaseID}`);
      return false;
    }

    // 執行刪除
    visitFormArray.splice(visitIndex, 1);

    // 如果該個案已無任何 visitForm，可視情況是否也要從 caseList 中移除整筆
    if (visitFormArray.length === 0) {
      caseList.splice(caseIndex, 1);
    }

    // 寫回檔案
    fs.writeFileSync(this.visitformPath, JSON.stringify(caseList, null, 2), 'utf8');

    console.log(`✅ 成功刪除 CaseID: ${CaseID} 中的 VisitID: ${VisitID}`);
    return true;
  }
  //#endregion

  //#region 個案通報轉介單
  async getReferralForm(searchParams: any): Promise<any[]> {
    if (!fs.existsSync(this.referralTemplatePath)) {
      return [];
    }

    const fileData = fs.readFileSync(this.referralTemplatePath, 'utf8');
    const caseList = JSON.parse(fileData);

    if (searchParams.mode === 'add') {
      return Array.isArray(caseList) ? caseList : [caseList];
    }
    return Array.isArray(caseList) ? caseList : [caseList];
  }

  async getReferralList(searchParams: any): Promise<any[]> {
    if (!fs.existsSync(this.referralFormPath)) {
      return [];
    }

    const fileData = fs.readFileSync(this.referralFormPath, 'utf8');
    const caseList = JSON.parse(fileData);

    if (!searchParams.CaseID) {
      return [];
    }

    // 找出符合 CaseID 的資料
    const matched = caseList.filter((item: any) => item.CaseID === searchParams.CaseID);
    return matched;
  }

  async updateReferralForm(dataList: any[]): Promise<boolean> {
    let caseList: any[] = [];

    // 讀取現有資料
    if (fs.existsSync(this.referralFormPath)) {
      const fileData = fs.readFileSync(this.referralFormPath, 'utf8');

      if (fileData.trim().length > 0) {
        caseList = JSON.parse(fileData);
      } else {
        caseList = [];
      }
    }

    // 🔍 取得目前所有 ReferralID 的最大值
    const allReferralIds = caseList
      .flatMap(item => item.referralForm || [])
      .map(r => parseInt(r?.ReferralID))
      .filter(id => !isNaN(id));
    let maxReferralId = allReferralIds.length > 0 ? Math.max(...allReferralIds) : 0;

    for (const data of dataList) {
      const caseIndex = caseList.findIndex(item => item.CaseID === data.CaseID);
      const referralIdFromClient = data.ReferralID ?? null;

      const newReferralData: any = {
        ReferralID: '',
        templateId: data.templateId,
        title: data.title,
        referral_items: data.referral_items ?? [],
        note: data.note ?? '',
      };

      if (caseIndex !== -1) {
        // 該個案存在
        if (!Array.isArray(caseList[caseIndex].referralForm)) {
          caseList[caseIndex].referralForm = [];
        }

        const referralIndex = caseList[caseIndex].referralForm.findIndex(r => r.ReferralID === referralIdFromClient);

        if (referralIdFromClient && referralIndex !== -1) {
          // 編輯 → 沿用原本的 ReferralID
          newReferralData.ReferralID = referralIdFromClient;
          caseList[caseIndex].referralForm[referralIndex] = newReferralData;
        } else {
          // 新增 → 產生新的 ReferralID
          newReferralData.ReferralID = String(++maxReferralId);
          caseList[caseIndex].referralForm.push(newReferralData);
        }
      } else {
        // 新個案 → 新增 Case 與轉介單
        newReferralData.ReferralID = String(++maxReferralId);
        const newEntry = {
          CaseID: data.CaseID,
          referralForm: [newReferralData]
        };
        caseList.push(newEntry);
      }
    }

    // 寫入檔案
    fs.writeFileSync(this.referralFormPath, JSON.stringify(caseList, null, 2), 'utf8');
    return true;
  }

  async deleteReferralForm(CaseID: string, ReferralID: string): Promise<boolean> {
    let caseList: any[] = [];

    // 讀取現有資料
    if (fs.existsSync(this.referralFormPath)) {
      const fileData = fs.readFileSync(this.referralFormPath, 'utf8');
      caseList = fileData.trim().length > 0 ? JSON.parse(fileData) : [];
    }

    // 找出對應個案
    const caseIndex = caseList.findIndex(item => item.CaseID === CaseID);
    if (caseIndex === -1) {
      console.warn(`找不到 CaseID: ${CaseID}`);
      return false;
    }

    // 若該個案沒有訪視表單，直接返回
    const referralFormArray = caseList[caseIndex].referralForm;
    if (!Array.isArray(referralFormArray)) {
      console.warn(`CaseID: ${CaseID} 沒有 referralForm`);
      return false;
    }

    // 找出指定 ReferralID 的索引
    const referralIndex = referralFormArray.findIndex(v => v.ReferralID === ReferralID);
    if (referralIndex === -1) {
      console.warn(`找不到 ReferralID: ${ReferralID} 對應於 CaseID: ${CaseID}`);
      return false;
    }

    // 執行刪除
    referralFormArray.splice(referralIndex, 1);

    // 如果該個案已無任何 visitForm，可視情況是否也要從 caseList 中移除整筆
    if (referralFormArray.length === 0) {
      caseList.splice(caseIndex, 1);
    }

    // 寫回檔案
    fs.writeFileSync(this.referralFormPath, JSON.stringify(caseList, null, 2), 'utf8');

    return true;
  }
  //#endregion

  //#region 個案管理紀錄表
  async getMgmtForm(searchParams: any): Promise<any[]> {
    if (!fs.existsSync(this.mgmtTemplatePath)) {
      return [];
    }

    const fileData = fs.readFileSync(this.mgmtTemplatePath, 'utf8');
    const caseList = JSON.parse(fileData);

    if (searchParams.mode === 'add') {
      return Array.isArray(caseList) ? caseList : [caseList];
    }
    return Array.isArray(caseList) ? caseList : [caseList];
  }

  async getMgmtList(searchParams: any): Promise<any[]> {
    if (!fs.existsSync(this.mgmtFormPath)) {
      return [];
    }

    const fileData = fs.readFileSync(this.mgmtFormPath, 'utf8');
    const caseList = JSON.parse(fileData);

    if (!searchParams.CaseID) {
      return [];
    }

    // 找出符合 CaseID 的資料
    const matched = caseList.filter((item: any) => item.CaseID === searchParams.CaseID);
    return matched;
  }

  async updateMgmtForm(dataList: any[]): Promise<boolean> {
    let caseList: any[] = [];

    // 讀取現有資料
    if (fs.existsSync(this.mgmtFormPath)) {
      const fileData = fs.readFileSync(this.mgmtFormPath, 'utf8');
      caseList = fileData.trim() ? JSON.parse(fileData) : [];
    }

    // 取得目前所有 MgmtID 最大值
    const allMgmtIds = caseList
      .flatMap(item => item.mgmt_form || [])
      .map(v => parseInt(v?.MgmtID))
      .filter(id => !isNaN(id));
    let maxMgmtId = allMgmtIds.length > 0 ? Math.max(...allMgmtIds) : 0;

    for (const data of dataList) {
      const caseIndex = caseList.findIndex(item => item.CaseID === data.CaseID);
      const mgmtIdFromClient = data.MgmtID ?? null;

      const newMgmtData: any = {
        MgmtID: '',
        templateId: data.templateId,
        title: data.title,
        mgmt_items: data.mgmt_items
      };

      if (caseIndex !== -1) {
        // 該個案存在
        if (!Array.isArray(caseList[caseIndex].mgmt_form)) {
          caseList[caseIndex].mgmt_form = [];
        }

        const mgmtIndex = caseList[caseIndex].mgmt_form.findIndex(v => v.MgmtID === mgmtIdFromClient);

        if (mgmtIdFromClient && mgmtIndex !== -1) {
          // 編輯 → 沿用原本的 MgmtID
          newMgmtData.MgmtID = mgmtIdFromClient;
          caseList[caseIndex].mgmt_form[mgmtIndex] = newMgmtData;
        } else {
          // 新增 → 產生新的 MgmtID
          newMgmtData.MgmtID = String(++maxMgmtId);
          caseList[caseIndex].mgmt_form.push(newMgmtData);
        }
      } else {
        // 新個案 → 新增 Case 與管理紀錄
        newMgmtData.MgmtID = String(++maxMgmtId);
        const newEntry = {
          CaseID: data.CaseID,
          mgmt_form: [newMgmtData]
        };
        caseList.push(newEntry);
      }
    }

    // 寫入檔案
    fs.writeFileSync(this.mgmtFormPath, JSON.stringify(caseList, null, 2), 'utf8');
    return true;
  }

  async deleteMgmtForm(CaseID: string, MgmtID: string): Promise<boolean> {
    let caseList: any[] = [];

    // 讀取現有資料
    if (fs.existsSync(this.mgmtFormPath)) {
      const fileData = fs.readFileSync(this.mgmtFormPath, 'utf8');
      caseList = fileData.trim().length > 0 ? JSON.parse(fileData) : [];
    }

    // 找出對應個案
    const caseIndex = caseList.findIndex(item => item.CaseID === CaseID);
    if (caseIndex === -1) {
      console.warn(`找不到 CaseID: ${CaseID}`);
      return false;
    }

    // 若該個案沒有訪視表單，直接返回
    const FormArray = caseList[caseIndex].mgmt_form;
    if (!Array.isArray(FormArray)) {
      console.warn(`CaseID: ${CaseID} 沒有 mgmt_form`);
      return false;
    }

    // 找出指定 MgmtID 的索引
    const mgmtIndex = FormArray.findIndex(v => v.MgmtID === MgmtID);
    if (mgmtIndex === -1) {
      console.warn(`找不到 MgmtID: ${MgmtID} 對應於 CaseID: ${CaseID}`);
      return false;
    }

    // 執行刪除
    FormArray.splice(mgmtIndex, 1);

    // 如果該個案已無任何 mgmt_form，可視情況是否也要從 caseList 中移除整筆
    if (FormArray.length === 0) {
      caseList.splice(caseIndex, 1);
    }

    // 寫回檔案
    fs.writeFileSync(this.mgmtFormPath, JSON.stringify(caseList, null, 2), 'utf8');

    console.log(`✅ 成功刪除 CaseID: ${CaseID} 中的 MgmtID: ${MgmtID}`);
    return true;
  }
  //#endregion


  //#region 預防保健紀錄表
  async getHealthList(searchParams: any): Promise<any[]> {
    if (!fs.existsSync(this.healthFormPath)) {
      return [];
    }

    const fileData = fs.readFileSync(this.healthFormPath, 'utf8');
    const caseList = JSON.parse(fileData);

    if (!searchParams.CaseID) {
      return [];
    }

    // 找出符合 CaseID 的資料
    const matched = caseList.filter((item: any) => item.CaseID === searchParams.CaseID);
    return matched;
  }
  //#endregion
}
