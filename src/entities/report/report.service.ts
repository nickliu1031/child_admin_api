import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { DataSource } from 'typeorm';

import * as path from 'path';
import * as ExcelJS from 'exceljs';

import { CommonService } from '../../common/common.service';

let pgSource: any;

const list: any = [
  // {
  //   name: '幼兒個案清單 no use',
  //   value: 'R01',
  //   pages: [
  //     {
  //       name: '幼兒個案清單',
  //       startRow: 6
  //     }
  //   ]
  // },
  {
    name: '各行政區資源布建情形',
    value: 'R02',
    pages: [
      {
        name: '行政區已布建情形',
        startRow: 6,
        sp: {
          name: 'R02_Resource_Deployment_By_District',
          params: [
            { name: '@StartDate', from: 'sdate' },
            { name: '@EndDate', from: 'edate' }
          ]
        }
      }
    ]
  },
  {
    name: '指定收案媒合狀況統計',
    value: 'R03',
    pages: [
      {
        name: '工作表1',
        startRow: 6,
        sp: {
          name: 'R03_Designated_Case_List',
          params: []
        }
      }
    ]
  },
  {
    name: '院所新生兒轉介成效統計',
    value: 'R04',
    pages: [
      {
        name: '工作表1',
        startRow: 5,
        sp: {
          name: 'R04_NewBornChilds_Trans_Count',
          params: [
            { name: '@StartDate', from: 'sdate' },
            { name: '@EndDate', from: 'edate' }
          ]
        }
      }
    ]
  },
  {
    name: '媒合平台使用情形統計',
    value: 'R05',
    pages: [
      {
        name: '工作表1',
        startRow: 6,
        sp: {
          name: 'R05_ApplyJoinContact_UsingCount',
          params: [
            { name: '@StartDate', from: 'sdate' },
            { name: '@EndDate', from: 'edate' }
          ]
        }
      }
    ]
  },
  {
    name: '各區院所年度收案情形',
    value: 'R06',
    pages: [
      {
        name: '各區院所收案數與品質成效',
        startRow: 6,
        sp: {
          name: 'R06_Hospital_Case_Intake_Report',
          params: [
            { name: '@StartDate', from: 'sdate' },
            { name: '@EndDate', from: 'edate' }
          ]
        }
      }
    ]
  },
  {
    name: '醫師收案總數與年齡分布統計',
    value: 'R07',
    pages: [
      {
        name: '醫師於年度期程內之收案總數統計',
        startRow: 6,
        sp: {
          name: 'R07_Doctor_Case_Counts_Age_Group_Distribution',
          params: [
            { name: '@StartDate', from: 'sdate' },
            { name: '@EndDate', from: 'edate' }
          ]
        }
      },
      {
        name: '個案收案時年齡分佈統計表',
        startRow: 7
      }
    ]
  },
  {
    name: '個案管理細項統計',
    value: 'R08',
    pages: [
      {
        name: '幼兒個案管理細項統計',
        startRow: 7,
        sp: {
          name: 'R08_ChildCase_DetailList',
          params: [
            { name: '@StartDate', from: 'sdate' },
            { name: '@EndDate', from: 'edate' }
          ]
        }
      }
    ]
  },
  {
    name: '個案逾期未完成管理項目統計',
    value: 'R09',
    pages: [
      {
        name: '工作表1',
        startRow: 6,
        sp: {
          name: 'R09_Overtime_Case',
          params: []
        }
      }
    ]
  },
  {
    name: '個案結案理由統計',
    value: 'R10',
    pages: [
      {
        name: '幼兒個案結案理由統計',
        startRow: 6,
        sp: {
          name: 'R10_CaseEnd_Reason',
          params: [
            { name: '@StartDate', from: 'sdate' },
            { name: '@EndDate', from: 'edate' }
          ]
        }
      }
    ]
  },
  {
    name: '行政審查情形統計',
    value: 'R11',
    pages: [
      {
        name: '工作表1',
        startRow: 7,
        sp: {
          name: 'R11_CaseReview_List',
          params: []
        }
      }
    ]
  },
  {
    name: '個案變更專責醫師次數統計',
    value: 'R12',
    pages: [
      {
        name: '工作表1',
        startRow: 6,
        sp: {
          name: 'R12_Case_DocChange_Count',
          params: [
            { name: '@StartDate', from: 'sdate' },
            { name: '@EndDate', from: 'edate' }
          ]
        }
      }
    ]
  },
  // {
  //   name: '通報轉介及居家訪視個案名單 no use',
  //   value: 'R13',
  //   pages: [
  //     {
  //       name: '通報疑似發展遲緩個案名單',
  //       startRow: 7
  //     },
  //     {
  //       name: '脆家與兒少保通報轉介個案名單',
  //       startRow: 7
  //     },
  //     {
  //       name: '新生兒延長性黃疸轉介',
  //       startRow: 7
  //     },
  //     {
  //       name: '居家訪視個案名單',
  //       startRow: 7
  //     }
  //   ]
  // }
]

@Injectable()
export class ReportService implements OnModuleInit, OnModuleDestroy {
  constructor(
    private readonly commonService: CommonService,
  ) {

    const db = this.commonService.get('database');
    pgSource = new DataSource({
      type: db.type,
      host: db.host,
      port: db.port,
      username: db.username,
      password: db.password,
      database: db.database,
      synchronize: false,
      logging: false,
      options: {
        encrypt: false,
        enableArithAbort: true,
      }
    });

  }

  async onModuleInit() {
    if (!pgSource.isInitialized) {
      await pgSource.initialize();
    }
  }
  async onModuleDestroy() {
    if (pgSource?.isInitialized) {
      await pgSource.destroy();
      console.log('[pgSource] connection destroyed');
    }
  }
  async data_get_report(data_import: any): Promise<any> {
    const res_json: any = { success: 'N', message: '' };

    try {
      const res: any = await report_data(data_import);
      const { buffer, filename }: any = await processExcel(res);

      res_json.success = 'Y';
      res_json.message = 'success';
      res_json.object = {
        buffer, filename
      };

      return res_json;

    } catch (err: any) {
      res_json.message = err.message;
      return res_json;
    }
  }
}

async function report_data(data_import: any) {
  const type = data_import.type;
  const condition = data_import.condition;
  const account = data_import.account;

  const res = {
    account: account,
    condition: condition,
    type: type,
    obj: []
  };

  const reportDef = list.find(r => r.value === type);
  if (!reportDef) {
    return res; // 找不到對應定義就回空
  }

  const sql_condition = createCondition(type, data_import);
  const data_res: any[] = [];

  // 逐頁執行 (若該頁未設定 sp，填空陣列以保持索引對應)
  for (const page of reportDef.pages) {
    if (page.sp) {
      const paramValues = page.sp.params.map(p => sql_condition[p.from]);
      const paramPlaceholders = page.sp.params.map((p, idx) => `${p.name} = @${idx}`).join(', ');
      const sql = `EXEC ${page.sp.name} ${paramPlaceholders}`;
      const rows = await pgSource.query(sql, paramValues);
      data_res.push(rows);
    } else {
      data_res.push([]);
    }
  }

  res.obj = data_res;
  return res;
}

async function processExcel(import_data: any) {
  let buffer: any;
  let filename = '';
  const account = import_data.account;

  const type = import_data.type;

  const a2_str = createConditionTitle(type, import_data);
  const a3_str = '製表人：' + account + '製表日期：' + getTodayString();

  const workbook = new ExcelJS.Workbook();

  const report_obj = list.find((item: any) => item.value === type);
  const tempName = report_obj.name;
  // 1) 取得範本路徑

  const templatePath = path.resolve(process.cwd(), './xlsx_template/' + tempName + '.xlsx');
  console.log('templatePath: ' + templatePath)
  // 2) 以 readFile 讀入既有 xlsx 範本
  await workbook.xlsx.readFile(templatePath);

  // 3) 選擇要操作的工作表
  for (let index = 0; index < report_obj.pages.length; index++) {
    const item = report_obj.pages[index];

    const sheet = workbook.getWorksheet(item.name);
    const data = import_data.obj[index] ?? [];
    const startRow = item.startRow;
    const n = data.length;

    sheet.getCell('A2').value = a2_str;
    sheet.getCell('A3').value = a3_str;

    if (n > 0) {
      // sheet.spliceRows(startRow, 0, ...Array(n).fill([]));

      // 產生 n 個不同的空陣列
      // const emptyRows = Array.from({ length: n }, () => []);
      // sheet.spliceRows(startRow, 0, ...emptyRows);

      // 用迴圈插入空列，避免展開過多參數造成堆疊溢位
      // for (let i = 0; i < n; i++) {
      //   sheet.spliceRows(startRow, 0, []);
      // }
      // for (let i = 0; i < n; i++) {
      //   const r = startRow + i;
      //   writeRowSequential(sheet, r, data[i]);
      // }

      // 先將所有資料轉成陣列（每一列一個陣列）
      const rows = data.map(rec => Array.isArray(rec) ? rec : Object.values(rec ?? {}));
      sheet.insertRows(startRow, rows);
    }
  }

  // 5) 輸出 Buffer 與檔名
  const uint8 = await workbook.xlsx.writeBuffer();
  // eslint-disable-next-line prefer-const
  buffer = Buffer.from(uint8);
  filename = `${tempName}${getTodayString()}.xlsx`;

  return { buffer, filename }
}

//建立查詢條件
function createCondition(type: string, import_data: any) {
  const OrganName = import_data.condition.OrganName;
  const careStart = import_data.condition.careStart;
  const careEnd = import_data.condition.careEnd;
  const doc_name = import_data.condition.doc_name;
  const other_edate = import_data.condition.other_edate;
  const other_sdate = import_data.condition.other_sdate;
  const schedule = import_data.condition.schedule;

  const condition: any = {};

  if (['R01', 'R02', 'R03', 'R04', 'R05', 'R06', 'R07', 'R08', 'R09', 'R10', 'R11' , 'R12', 'R13'].includes(type)) {
    let sdate = careStart;
    let edate = careEnd;
    if (schedule === 'customPeriod') {
      sdate = other_sdate;
      edate = other_edate;
    }

    condition.sdate = sdate;
    condition.edate = edate;

    if (OrganName)
      condition.OrganName = OrganName;
    if (doc_name)
      condition.doc_name = doc_name;

  } 
  // else if (['R03'].includes(type)) {
  //   let sdate = careStart;
  //   let edate = careEnd;
  //   if (schedule === 'customPeriod') {
  //     sdate = other_sdate;
  //     edate = other_edate;
  //   }
  //   condition.sdate = sdate;
  //   condition.edate = edate;

  // } else if (['R07'].includes(type)) {
  //   let sdate = careStart;
  //   if (schedule === 'customPeriod') {
  //     sdate = other_sdate;
  //   }
  //   condition.sdate = sdate;

  // } else if (['R08'].includes(type)) {
  //   const sdate = other_sdate;
  //   const edate = other_edate;
  //   condition.sdate = sdate;
  //   condition.edate = edate;

  // } else if (['R09'].includes(type)) {
  //   if (OrganName)
  //     condition.OrganName = OrganName;
  //   if (doc_name)
  //     condition.doc_name = doc_name;
  // }

  return condition;
}
//建立製表條件
function createConditionTitle(type: string, import_data: any) {
  const account = import_data.account;
  const OrganName = import_data.condition.OrganName;
  const careStart = import_data.condition.careStart;
  const careEnd = import_data.condition.careEnd;
  const doc_name = import_data.condition.doc_name;
  const other_edate = import_data.condition.other_edate;
  const other_sdate = import_data.condition.other_sdate;
  const schedule = import_data.condition.schedule;

  let a2_str = '製表條件：' + account;

  if (['R01', 'R02', 'R04', 'R05', 'R06'].includes(type)) {
    let sdate = careStart;
    let edate = careEnd;
    if (schedule === 'customPeriod') {
      sdate = other_sdate;
      edate = other_edate;
    }
    const str1 = `、${sdate}~${edate}`
    a2_str += str1;

    if (OrganName) a2_str += `、${OrganName}`
    if (doc_name) a2_str += `、${doc_name}`

  } else if (['R03'].includes(type)) {
    let sdate = careStart;
    let edate = careEnd;
    if (schedule === 'customPeriod') {
      sdate = other_sdate;
      edate = other_edate;
    }
    const str1 = `、${sdate}~${edate}`
    a2_str += str1;
  } else if (['R07'].includes(type)) {
    let sdate = careStart;
    if (schedule === 'customPeriod') {
      sdate = other_sdate;
    }
    const str1 = `、${sdate}`
    a2_str += str1;
  } else if (['R08'].includes(type)) {
    const sdate = other_sdate;
    const edate = other_edate;
    const str1 = `、${sdate}~${edate}`
    a2_str += str1;
  } else if (['R09'].includes(type)) {
    if (OrganName) a2_str += `、${OrganName}`
    if (doc_name) a2_str += `、${doc_name}`
  }

  return a2_str;
}

// 欄號 → 欄字母（1→A, 27→AA）
function colNumberToLetter(n: number): string {
  let s = '';
  while (n > 0) {
    const m = (n - 1) % 26;
    s = String.fromCharCode(65 + m) + s;
    n = Math.floor((n - 1) / 26);
  }
  return s;
}
// 將一筆資料「依序」寫到指定列（從第1欄開始）
function writeRowSequential(ws: ExcelJS.Worksheet, rowNumber: number, rec: any) {
  const values: any[] = Array.isArray(rec) ? rec : Object.values(rec ?? {});
  for (let i = 0; i < values.length; i++) {
    const colIdx = i + 1; // 第1欄開始
    const addr = `${colNumberToLetter(colIdx)}${rowNumber}`;
    ws.getCell(addr).value = values[i];
  }
}

function getTodayString(): string {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}${mm}${dd}`;
}