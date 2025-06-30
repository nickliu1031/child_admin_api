import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { QSCourseELearning } from './QS_CourseELearning.entity';
import { QSCourseELearningSection } from './QS_CourseELearningSection.entity';

@Injectable()
export class CreditService {
  constructor(
    @InjectRepository(QSCourseELearning)
    private qSCourseELearningRepository: Repository<QSCourseELearning>,
    @InjectRepository(QSCourseELearningSection)
    private qSCourseELearningSectionRepository: Repository<QSCourseELearningSection>,
  ) { }

  async data_get_credit(data: any): Promise<any> {


    const res = [
      {
        "no": 1,
        "doctorName": "新平台測試醫師",
        "doctorId": "000001",
        "hospital": "測試機構",
        "healthBureau": "衛生局(測試)",
        "coreTraining": { "acquired": 0, "total": 4 },
        "specialTraining": { "acquired": 0, "total": 24 },
        "systemOperation": { "acquired": 0, "total": 0 },
        "practice": { "acquired": 0, "total": 3 },
        "status": "教育訓練-未完成"
      },
      {
        "no": 2,
        "doctorName": "測試個案",
        "doctorId": "doctor333",
        "hospital": "測試機構",
        "healthBureau": "衛生局(測試)",
        "coreTraining": { "acquired": 1, "total": 4 },
        "specialTraining": { "acquired": 0, "total": 24 },
        "systemOperation": { "acquired": 0, "total": 0 },
        "practice": { "acquired": 0, "total": 3 },
        "status": "教育訓練-未完成"
      },
      {
        "no": 3,
        "doctorName": "測試醫師1",
        "doctorId": "doctor111",
        "hospital": "測試機構2",
        "healthBureau": "衛生局(測試)",
        "coreTraining": { "acquired": 1, "total": 4 },
        "specialTraining": { "acquired": 0, "total": 40 },
        "systemOperation": { "acquired": 0, "total": 0 },
        "practice": { "acquired": 0, "total": 3 },
        "status": "教育訓練-未完成"
      },
      {
        "no": 4,
        "doctorName": "測試醫師2",
        "doctorId": "doctor222",
        "hospital": "測試機構",
        "healthBureau": "衛生局(測試)",
        "coreTraining": { "acquired": 2, "total": 4 },
        "specialTraining": { "acquired": 0, "total": 0 },
        "systemOperation": { "acquired": 0, "total": 0 },
        "practice": { "acquired": 0, "total": 3 },
        "status": "教育訓練-未完成"
      },
      {
        "no": 5,
        "doctorName": "彭小恩",
        "doctorId": "000000",
        "hospital": "測試機構",
        "healthBureau": "衛生局(測試)",
        "coreTraining": { "acquired": 1, "total": 4 },
        "specialTraining": { "acquired": 2, "total": 40 },
        "systemOperation": { "acquired": 0, "total": 0 },
        "practice": { "acquired": 0, "total": 3 },
        "status": "教育訓練-未完成"
      },
      {
        "no": 6,
        "doctorName": "牛XX",
        "doctorId": "060304",
        "hospital": "大安診所",
        "healthBureau": "衛生局(測試)",
        "coreTraining": { "acquired": 0, "total": 4 },
        "specialTraining": { "acquired": 0, "total": 24 },
        "systemOperation": { "acquired": 0, "total": 0 },
        "practice": { "acquired": 0, "total": 3 },
        "status": "教育訓練-未完成"
      },
      {
        "no": 7,
        "doctorName": "游大寶",
        "doctorId": "lebron",
        "hospital": "",
        "healthBureau": "衛生局(測試)",
        "coreTraining": { "acquired": 4, "total": 4 },
        "specialTraining": { "acquired": 40, "total": 40 },
        "systemOperation": { "acquired": 0, "total": 0 },
        "practice": { "acquired": 2, "total": 3 },
        "status": "教育訓練-未完成"
      }
    ];

    return res;
  }

  async data_get_courses(data: any): Promise<any> {
    const res = [
      {
        "courseType": "專業訓練",
        "domain": "（一）各類疫苗施打及風險評估【8學分】",
        "topic": "B.疫苗接種不良反應與常見爭議",
        "courseName": "疫苗接種常見問題與疫苗接種不良反應",
        "credits": 1,
        "date": "2023/07/12"
      },
      {
        "courseType": "複訓",
        "domain": "（二）專責醫師計畫執行方案說明及資源說明",
        "topic": "新年度計畫執行方案說明",
        "courseName": "「112年度幼兒專責醫師制度計畫」執行方案說明",
        "credits": 1,
        "date": "2023/06/29"
      },
      {
        "courseType": "核心訓練",
        "domain": "（二）發展遲緩評估與報告",
        "topic": "發展遲緩評估要點與報告介紹",
        "courseName": "113發展遲緩評估與通報報告流程-台北場",
        "credits": 1,
        "date": "2023/06/29"
      },
      {
        "courseType": "核心訓練",
        "domain": "（二）專責醫師計畫執行方案說明及資源說明",
        "topic": "該年度計畫執行方案說明",
        "courseName": "「113年度幼兒專責醫師制度計畫」執行方案說明",
        "credits": 1,
        "date": "2023/06/29"
      },
      {
        "courseType": "核心訓練",
        "domain": "（四）面對兒虐及高危家庭處理技巧",
        "topic": "兒虐及家庭醫師相關處理流程",
        "courseName": "113兒少保護醫療-台北場",
        "credits": 1,
        "date": "2023/06/29"
      },
      {
        "courseType": "複訓",
        "domain": "（一）發展遲緩評估與通報報告",
        "topic": "發展遲緩評估要點與報告介紹",
        "courseName": "113發展遲緩評估與通報報告流程-台北場",
        "credits": 1,
        "date": "2024/06/26"
      }
    ];

    return res;
  }
}
