import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { QSCourseELearning } from './QS_CourseELearning.entity';
import { QSCourseELearningSection } from './QS_CourseELearningSection.entity';
import { CommonService } from '../../common/common.service';

@Injectable()
export class CreditService {
  constructor(
    private readonly commonService: CommonService,

    @InjectRepository(QSCourseELearning)
    private qSCourseELearningRepository: Repository<QSCourseELearning>,
    @InjectRepository(QSCourseELearningSection)
    private qSCourseELearningSectionRepository: Repository<QSCourseELearningSection>,
  ) {

    const config = this.commonService.get('elearning');

    this.coreTraining = config.coreTraining;
    this.specialTraining = config.specialTraining;
    this.systemOperation = config.systemOperation;
    this.practice = config.practice;
  }

  coreTraining = 0;
  specialTraining = 0;
  systemOperation = 0;
  practice = 0;

  async data_get_credit(data: any): Promise<any> {
    const doc_name = data.doc_name;
    const OrganName = data.OrganName;
    const division = data.division;
    const credit_status = data.credit_status;
    const other_sdate = data.other_sdate; //年度 2025
    const other_edate = data.other_edate; //年度 2025
    const citycode = data.citycode; //縣市
    // 轉換為數字年份 (允許只傳一個或兩個)
    const startYear = other_sdate ? parseInt(other_sdate, 10) : null;
    const endYear = other_edate ? parseInt(other_edate, 10) : null;

    //#region 醫師資訊
    const query = this.qSCourseELearningRepository.manager
      .createQueryBuilder()
      .select([
        'hd.doctorName',
        'hd.account',
        'ho.OrganName',
        'ho1.OrganName',
      ])
      .from('HospitalDoctor', 'hd')
      .innerJoin('HospitalOrgan', 'ho', 'ho.OrganCode = hd.organCode')
      .innerJoin('HospitalOrgan', 'ho1', 'ho1.OrganRole = 1 AND ho1.OrganCityCode = ho.OrganCityCode');

    if (citycode) {
      query.andWhere('ho.OrganCityCode = :citycode ', { citycode: `${citycode}` });
    }

    if (doc_name) {
      query.andWhere('(hd.doctorName LIKE :doc_name OR hd.account LIKE :doc_name)', { doc_name: `%${doc_name}%` });
    }

    if (OrganName) {
      query.andWhere('(ho.OrganName LIKE :OrganName OR ho.OrganCode LIKE :OrganName)', { OrganName: `%${OrganName}%` });
    }

    if (division) {
      query.andWhere('hd.Specialty = :division', { division: division });
    }

    const doc_res = await query.getRawMany();
    //#endregion

    //#region 課程資訊
    const learning_res = await this.qSCourseELearningRepository.manager
      .createQueryBuilder()
      .select([
        'qce.ELCode',
        'qce.ELName',
        'qce.IsEnable as el_IsEnable',
        'qce.QuizCount',

        'qces.ELSCode',
        'qces.ELSName',
        'qces.IsEnable as els_IsEnable'
      ])
      .from('QS_CourseELearningSection', 'qces')
      .innerJoin('QS_CourseELearning', 'qce', 'qce.IsEnable = 1 AND qce.ELCode = qces.ELCode')
      .orderBy('qces.ELCode')
      .addOrderBy('qces.ELSCode')
      .getRawMany();
    //#endregion

    //#region 課程通過資訊

    // 取得所有醫師的 account
    const accounts = doc_res.map(d => d.hd_account);
    let score_res = [];
    const BATCH_SIZE = 2000; // sql server 參數必須小於2100，保險起見給2000

    for (let i = 0; i < accounts.length; i += BATCH_SIZE) {
      const batch = accounts.slice(i, i + BATCH_SIZE);
      const scoreQuery = this.qSCourseELearningRepository.manager
        .createQueryBuilder()
        .select([
          'ELCode',
          'ELSCode',
          'IsPass',
          'PersonID',
          'ExamDate'
        ])
        .from('QS_LearningScore', 'ls')
        .where('ls.PersonID IN (:...accounts)', { accounts: batch });

      // 年度 / 年度區間條件 (只會提供西元年)
      if (startYear && endYear) {
        scoreQuery.andWhere(
          'ls.ExamDate BETWEEN :startDate AND :endDate',
          { startDate: `${startYear}-01-01`, endDate: `${endYear}-12-31` }
        );
      } else if (startYear) {
        // 只有起始年：查詢大於等於該年年初
        scoreQuery.andWhere('ls.ExamDate >= :startDate', { startDate: `${startYear}-01-01` });
      } else if (endYear) {
        // 只有結束年：查詢小於等於該年年末
        scoreQuery.andWhere('ls.ExamDate <= :endDate', { endDate: `${endYear}-12-31` });
      }

      const batchResult = await scoreQuery.getRawMany();
      score_res = score_res.concat(batchResult);
    }
    // score_res的資料按照 ExamDate(日期格式)的年度分類 [{  Year: '114', score []},... ]
    // 分組（忽略沒有日期或無法解析的資料）
    const group_scores: any = score_res.reduce((acc: any[], curr: any) => {
      if (!curr.ExamDate) return acc;
      const dt = new Date(curr.ExamDate);
      if (isNaN(dt.getTime())) return acc;
      const rocYear = (dt.getFullYear()).toString();
      let bucket = acc.find(g => g.Year === rocYear);
      if (!bucket) {
        bucket = { Year: rocYear, score: [] };
        acc.push(bucket);
      }
      bucket.score.push(curr);
      return acc;
    }, []);
    //#endregion

    let res = [];
    group_scores.forEach(item => {
      const year = item.Year;
      const score = item.score;

      score_res = this.build_credit_res(doc_res, learning_res, score, year, credit_status);
      res = [...score_res];
    });

    // const res = [
    //   {
    //     "no": 1,
    //     "doctorName": "新平台測試醫師",
    //     "doctorId": "000001",
    //     "hospital": "測試機構",
    //     "healthBureau": "衛生局(測試)",
    //     "coreTraining": { "acquired": 0, "total": 4 },
    //     "specialTraining": { "acquired": 0, "total": 24 },
    //     "systemOperation": { "acquired": 0, "total": 0 },
    //     "practice": { "acquired": 0, "total": 3 },
    //     "status": "教育訓練-未完成"
    //   },
    //   {
    //     "no": 2,
    //     "doctorName": "測試個案",
    //     "doctorId": "doctor333",
    //     "hospital": "測試機構",
    //     "healthBureau": "衛生局(測試)",
    //     "coreTraining": { "acquired": 1, "total": 4 },
    //     "specialTraining": { "acquired": 0, "total": 24 },
    //     "systemOperation": { "acquired": 0, "total": 0 },
    //     "practice": { "acquired": 0, "total": 3 },
    //     "status": "教育訓練-未完成"
    //   },
    //   {
    //     "no": 3,
    //     "doctorName": "測試醫師1",
    //     "doctorId": "doctor111",
    //     "hospital": "測試機構2",
    //     "healthBureau": "衛生局(測試)",
    //     "coreTraining": { "acquired": 1, "total": 4 },
    //     "specialTraining": { "acquired": 0, "total": 40 },
    //     "systemOperation": { "acquired": 0, "total": 0 },
    //     "practice": { "acquired": 0, "total": 3 },
    //     "status": "教育訓練-未完成"
    //   },
    //   {
    //     "no": 4,
    //     "doctorName": "測試醫師2",
    //     "doctorId": "doctor222",
    //     "hospital": "測試機構",
    //     "healthBureau": "衛生局(測試)",
    //     "coreTraining": { "acquired": 2, "total": 4 },
    //     "specialTraining": { "acquired": 0, "total": 0 },
    //     "systemOperation": { "acquired": 0, "total": 0 },
    //     "practice": { "acquired": 0, "total": 3 },
    //     "status": "教育訓練-未完成"
    //   },
    //   {
    //     "no": 5,
    //     "doctorName": "彭小恩",
    //     "doctorId": "000000",
    //     "hospital": "測試機構",
    //     "healthBureau": "衛生局(測試)",
    //     "coreTraining": { "acquired": 1, "total": 4 },
    //     "specialTraining": { "acquired": 2, "total": 40 },
    //     "systemOperation": { "acquired": 0, "total": 0 },
    //     "practice": { "acquired": 0, "total": 3 },
    //     "status": "教育訓練-未完成"
    //   },
    //   {
    //     "no": 6,
    //     "doctorName": "牛XX",
    //     "doctorId": "060304",
    //     "hospital": "大安診所",
    //     "healthBureau": "衛生局(測試)",
    //     "coreTraining": { "acquired": 0, "total": 4 },
    //     "specialTraining": { "acquired": 0, "total": 24 },
    //     "systemOperation": { "acquired": 0, "total": 0 },
    //     "practice": { "acquired": 0, "total": 3 },
    //     "status": "教育訓練-未完成"
    //   },
    //   {
    //     "no": 7,
    //     "doctorName": "游大寶",
    //     "doctorId": "lebron",
    //     "hospital": "",
    //     "healthBureau": "衛生局(測試)",
    //     "coreTraining": { "acquired": 4, "total": 4 },
    //     "specialTraining": { "acquired": 40, "total": 40 },
    //     "systemOperation": { "acquired": 0, "total": 0 },
    //     "practice": { "acquired": 2, "total": 3 },
    //     "status": "教育訓練-未完成"
    //   }
    // ];

    return res;
  }
  build_credit_res(doc: any[], learning: any[], score: any[], year: string, credit_status = null) {
    // 類型對應
    const typeMap = {
      coreTraining: this.coreTraining,
      specialTraining: this.specialTraining,
      systemOperation: this.systemOperation,
      practice: this.practice,
    };

    // 取得每個類型的學分總數
    function getTotal(type: keyof typeof typeMap) {
      const item = learning.find(l => l.qce_ELCode === typeMap[type]);
      return item ? (item.qce_QuizCount || 0) : 0;
    }

    // 取得每個類型已通過的數量
    function getAcquired(type: keyof typeof typeMap, personId: string) {
      // 先找出該類型所有 section code
      const elsCodes = learning
        .filter(l => l.qce_ELCode === typeMap[type])
        .map(l => l.qces_ELSCode);

      // 找出該醫師通過的 section
      return score.filter(
        s => s.PersonID === personId &&
          s.ELCode === typeMap[type] &&
          elsCodes.includes(s.ELSCode) &&
          s.IsPass
      ).length;
    }

    // 產生 res
    return doc.map((d, idx) => {
      const personId = d.hd_account;
      const core = {
        acquired: getAcquired('coreTraining', personId),
        total: getTotal('coreTraining'),
      };
      const special = {
        acquired: getAcquired('specialTraining', personId),
        total: getTotal('specialTraining'),
      };
      const system = {
        acquired: getAcquired('systemOperation', personId),
        total: getTotal('systemOperation'),
      };
      const practice = {
        acquired: getAcquired('practice', personId),
        total: getTotal('practice'),
      };

      // 只要有一個未完成就為 0，全部完成才為 1
      const status = core.acquired < core.total ||
        special.acquired < special.total ||
        system.acquired < system.total ||
        practice.acquired < practice.total
        ? 0
        : 1;

      // status如果是null就全部顯示，如果是有指定則只顯示指定的狀態 ex: 0 顯示未完成
      if (credit_status !== null && credit_status !== undefined && credit_status !== status.toString()) {
        return null;
      }

      return {
        year: year,
        no: idx + 1,
        doctorName: d.hd_doctorName,
        doctorId: d.hd_account,
        hospital: d.ho_OrganName,
        healthBureau: d.ho1_OrganName,
        coreTraining: core,
        specialTraining: special,
        systemOperation: system,
        practice: practice,
        status,
      };
    }).filter(item => item);
  }

  async data_get_courses(data: any): Promise<any> {

    const account = data.account;

    //#region 課程資訊
    const learning_res = await this.qSCourseELearningRepository.manager
      .createQueryBuilder()
      .select([
        'qce.ELCode',
        'qce.ELName',
        'qce.IsEnable as el_IsEnable',
        'qce.QuizCount',

        'qces.ELSCode',
        'qces.ELSName',
        'qces.IsEnable as els_IsEnable'
      ])
      .from('QS_CourseELearningSection', 'qces')
      .innerJoin('QS_CourseELearning', 'qce', 'qce.IsEnable = 0 AND qce.ELCode = qces.ELCode')
      .orderBy('qces.ELCode')
      .addOrderBy('qces.ELSCode')
      .getRawMany();
    //#endregion

    const score_res = await this.qSCourseELearningRepository.manager
      .createQueryBuilder()
      .select([
        'ELCode',
        'ELSCode',
        'IsPass',
        'ExamDate',
        'PersonID'
      ])
      .from('QS_LearningScore', 'ls')
      .where('ls.PersonID = :account', { account: account })
      .getRawMany();

    const res = this.build_course_res(learning_res, score_res);

    // const res = [
    //   {
    //     "courseType": "專業訓練",
    //     "domain": "（一）各類疫苗施打及風險評估【8學分】",
    //     "topic": "B.疫苗接種不良反應與常見爭議",
    //     "courseName": "疫苗接種常見問題與疫苗接種不良反應",
    //     "credits": 1,
    //     "date": "2023/07/12"
    //   },
    //   {
    //     "courseType": "複訓",
    //     "domain": "（二）專責醫師計畫執行方案說明及資源說明",
    //     "topic": "新年度計畫執行方案說明",
    //     "courseName": "「112年度幼兒專責醫師制度計畫」執行方案說明",
    //     "credits": 1,
    //     "date": "2023/06/29"
    //   },
    //   {
    //     "courseType": "核心訓練",
    //     "domain": "（二）發展遲緩評估與報告",
    //     "topic": "發展遲緩評估要點與報告介紹",
    //     "courseName": "113發展遲緩評估與通報報告流程-台北場",
    //     "credits": 1,
    //     "date": "2023/06/29"
    //   },
    //   {
    //     "courseType": "核心訓練",
    //     "domain": "（二）專責醫師計畫執行方案說明及資源說明",
    //     "topic": "該年度計畫執行方案說明",
    //     "courseName": "「113年度幼兒專責醫師制度計畫」執行方案說明",
    //     "credits": 1,
    //     "date": "2023/06/29"
    //   },
    //   {
    //     "courseType": "核心訓練",
    //     "domain": "（四）面對兒虐及高危家庭處理技巧",
    //     "topic": "兒虐及家庭醫師相關處理流程",
    //     "courseName": "113兒少保護醫療-台北場",
    //     "credits": 1,
    //     "date": "2023/06/29"
    //   },
    //   {
    //     "courseType": "複訓",
    //     "domain": "（一）發展遲緩評估與通報報告",
    //     "topic": "發展遲緩評估要點與報告介紹",
    //     "courseName": "113發展遲緩評估與通報報告流程-台北場",
    //     "credits": 1,
    //     "date": "2024/06/26"
    //   }
    // ];

    return res;
  }
  build_course_res(learning: any[], score: any[]): any[] {
    // 只處理有通過的紀錄
    const passed = score.filter(s => s.IsPass);

    return passed.map(s => {
      // 找到對應的課程
      const course = learning.find(
        l => l.qce_ELCode === s.ELCode && l.qces_ELSCode === s.ELSCode
      );
      if (!course) return null;

      // 日期格式轉換
      const date = s.ExamDate
        ? new Date(s.ExamDate).toISOString().slice(0, 10).replace(/-/g, '/')
        : '';

      return {
        courseType: course.qce_ELName,
        domain: course.qce_ELName,
        topic: course.qces_ELSName,
        courseName: course.qces_ELSName,
        credits: 1,
        date: date,
      };
    }).filter(item => item);
  }
}
