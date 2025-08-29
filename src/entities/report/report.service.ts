import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { DataSource } from 'typeorm';

import * as path from 'path';
import * as ExcelJS from 'exceljs';

import { CommonService } from '../../common/common.service';

let pgSource: any;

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

  const sql_condition = createCondition(type, condition);

  if (type === 'R01') {
    //   const res = await pgSource.query(`
    // `);
    res.obj = [
      [
        {
          "county": "連江縣",
          "institution_code": "111111",
          "institution_name": "測試機構",
          "doctor_id": "lebron",
          "specialty": "兒科專科",
          "doctor_name": "游大寓",
          "total_cases": "69",
          "active_cases": "35",
          "age3_unclosed": "0",
          "distance_limit": "300",
          "K": "0",
          "L": "0",
          "M": "0",
          "N": "0",
          "O": "0",
          "P": "0",
          "Q": "0",
          "R": "0",
          "S": "0",
          "T": "0",
          "U": "0",
          "V": "0",
          "W": "1",
          "X": "0",
          "Y": "0",
          "Z": "0",
          "AA": "0",
          "AB": "0",
          "AC": "0",
          "AD": "0",
          "AE": "0",
          "AF": "0",
          "AG": "0",
          "AH": "0",
          "AI": "0",
          "AJ": "0",
          "AK": "0",
          "AL": "0",
          "AM": "3",
          "AN": "0",
          "AO": "6",
          "AP": "1",
          "AQ": "11",
          "AR": "2",
          "AS": "1",
          "AT": "0",
          "AU": "5",
          "AV": "1",
          "AW": "9",
          "AX": "0",
          "AY": "26",
          "AZ": "1",
          "BA": "4",
          "BB": "0",
          "BC": "3",
          "BD": "0",
          "BE": "8",
          "BF": "2",
          "BG": "1",
          "BH": "0",
          "BI": "3",
          "BJ": "0",
          "BK": "11",
          "BL": "0",
          "BM": "2",
          "BN": "0",
          "BO": "0",
          "BP": "0",
          "BQ": "0",
          "BR": "0",
          "BS": "0",
          "BT": "0",
          "BU": "0",
          "BV": "0",
          "BW": "0",
          "BX": "0",
          "BY": "0",
          "BZ": "0",
          "CA": "0",
          "CB": "0",
          "CC": "0",
          "CD": "0",
          "CE": "0",
          "CF": "0",
          "CG": "1",
          "CH": "0",
          "CI": "0",
          "CJ": "0",
          "CK": "0",
          "CL": "0",
          "CM": "0",
          "CN": "0",
          "CO": "0",
          "CP": "0"
        },
        {
          "county": "連江縣",
          "institution_code": "111111",
          "institution_name": "測試機構",
          "doctor_id": "000000",
          "specialty": "其他專科",
          "doctor_name": "彭小恩",
          "total_cases": "12",
          "active_cases": "7",
          "age3_unclosed": "0",
          "distance_limit": "300",
          "K": "0",
          "L": "0",
          "M": "0",
          "N": "0",
          "O": "0",
          "P": "0",
          "Q": "0",
          "R": "0",
          "S": "0",
          "T": "0",
          "U": "0",
          "V": "0",
          "W": "1",
          "X": "0",
          "Y": "0",
          "Z": "0",
          "AA": "0",
          "AB": "0",
          "AC": "0",
          "AD": "0",
          "AE": "0",
          "AF": "0",
          "AG": "0",
          "AH": "0",
          "AI": "0",
          "AJ": "0",
          "AK": "0",
          "AL": "0",
          "AM": "0",
          "AN": "0",
          "AO": "0",
          "AP": "0",
          "AQ": "0",
          "AR": "0",
          "AS": "0",
          "AT": "0",
          "AU": "0",
          "AV": "0",
          "AW": "0",
          "AX": "0",
          "AY": "5",
          "AZ": "0",
          "BA": "0",
          "BB": "0",
          "BC": "0",
          "BD": "0",
          "BE": "0",
          "BF": "0",
          "BG": "0",
          "BH": "0",
          "BI": "0",
          "BJ": "0",
          "BK": "1",
          "BL": "0",
          "BM": "1",
          "BN": "1",
          "BO": "0",
          "BP": "1",
          "BQ": "0",
          "BR": "0",
          "BS": "0",
          "BT": "1",
          "BU": "0",
          "BV": "0",
          "BW": "0",
          "BX": "0",
          "BY": "0",
          "BZ": "1",
          "CA": "0",
          "CB": "1",
          "CC": "0",
          "CD": "0",
          "CE": "0",
          "CF": "0",
          "CG": "0",
          "CH": "0",
          "CI": "0",
          "CJ": "0",
          "CK": "0",
          "CL": "0",
          "CM": "0",
          "CN": "0",
          "CO": "0",
          "CP": "0"
        },
        {
          "county": "連江縣",
          "institution_code": "111111",
          "institution_name": "測試機構",
          "doctor_id": "doctor222",
          "specialty": "兒科專科",
          "doctor_name": "測試醫師2",
          "total_cases": "3",
          "active_cases": "0",
          "age3_unclosed": "0",
          "distance_limit": "300",
          "K": "0",
          "L": "0",
          "M": "0",
          "N": "0",
          "O": "0",
          "P": "0",
          "Q": "0",
          "R": "0",
          "S": "0",
          "T": "0",
          "U": "0",
          "V": "0",
          "W": "0",
          "X": "0",
          "Y": "0",
          "Z": "0",
          "AA": "0",
          "AB": "0",
          "AC": "0",
          "AD": "0",
          "AE": "0",
          "AF": "0",
          "AG": "0",
          "AH": "0",
          "AI": "0",
          "AJ": "0",
          "AK": "0",
          "AL": "0",
          "AM": "0",
          "AN": "0",
          "AO": "0",
          "AP": "0",
          "AQ": "0",
          "AR": "0",
          "AS": "0",
          "AT": "0",
          "AU": "0",
          "AV": "0",
          "AW": "0",
          "AX": "0",
          "AY": "1",
          "AZ": "1",
          "BA": "0",
          "BB": "0",
          "BC": "0",
          "BD": "0",
          "BE": "1",
          "BF": "0",
          "BG": "0",
          "BH": "0",
          "BI": "0",
          "BJ": "0",
          "BK": "0",
          "BL": "0",
          "BM": "0",
          "BN": "0",
          "BO": "0",
          "BP": "0",
          "BQ": "0",
          "BR": "0",
          "BS": "0",
          "BT": "0",
          "BU": "0",
          "BV": "0",
          "BW": "0",
          "BX": "0",
          "BY": "0",
          "BZ": "0",
          "CA": "0",
          "CB": "0",
          "CC": "0",
          "CD": "0",
          "CE": "0",
          "CF": "0",
          "CG": "0",
          "CH": "0",
          "CI": "0",
          "CJ": "0",
          "CK": "0",
          "CL": "0",
          "CM": "0",
          "CN": "0",
          "CO": "0",
          "CP": "0"
        },
        {
          "county": "連江縣",
          "institution_code": "111111",
          "institution_name": "測試機構",
          "doctor_id": "doctor111",
          "specialty": "其他專科",
          "doctor_name": "測試醫師1",
          "total_cases": "3",
          "active_cases": "0",
          "age3_unclosed": "0",
          "distance_limit": "300",
          "K": "0",
          "L": "0",
          "M": "0",
          "N": "0",
          "O": "0",
          "P": "0",
          "Q": "0",
          "R": "0",
          "S": "0",
          "T": "0",
          "U": "0",
          "V": "0",
          "W": "0",
          "X": "0",
          "Y": "0",
          "Z": "0",
          "AA": "0",
          "AB": "0",
          "AC": "0",
          "AD": "0",
          "AE": "0",
          "AF": "0",
          "AG": "0",
          "AH": "0",
          "AI": "0",
          "AJ": "0",
          "AK": "0",
          "AL": "0",
          "AM": "0",
          "AN": "0",
          "AO": "0",
          "AP": "0",
          "AQ": "0",
          "AR": "0",
          "AS": "0",
          "AT": "0",
          "AU": "0",
          "AV": "0",
          "AW": "0",
          "AX": "0",
          "AY": "0",
          "AZ": "0",
          "BA": "0",
          "BB": "1",
          "BC": "0",
          "BD": "1",
          "BE": "0",
          "BF": "1",
          "BG": "0",
          "BH": "0",
          "BI": "0",
          "BJ": "1",
          "BK": "0",
          "BL": "1",
          "BM": "1",
          "BN": "0",
          "BO": "0",
          "BP": "0",
          "BQ": "1",
          "BR": "0",
          "BS": "1",
          "BT": "0",
          "BU": "0",
          "BV": "0",
          "BW": "0",
          "BX": "0",
          "BY": "0",
          "BZ": "0",
          "CA": "0",
          "CB": "0",
          "CC": "0",
          "CD": "0",
          "CE": "0",
          "CF": "0",
          "CG": "0",
          "CH": "0",
          "CI": "0",
          "CJ": "0",
          "CK": "0",
          "CL": "0",
          "CM": "0",
          "CN": "0",
          "CO": "0",
          "CP": "0"
        },
        {
          "county": "連江縣",
          "institution_code": "1111111",
          "institution_name": "測試機構2",
          "doctor_id": "doctor111",
          "specialty": "其他專科",
          "doctor_name": "測試醫師1",
          "total_cases": "1",
          "active_cases": "1",
          "age3_unclosed": "0",
          "distance_limit": "300",
          "K": "0",
          "L": "0",
          "M": "0",
          "N": "0",
          "O": "0",
          "P": "0",
          "Q": "0",
          "R": "0",
          "S": "0",
          "T": "0",
          "U": "0",
          "V": "0",
          "W": "0",
          "X": "0",
          "Y": "0",
          "Z": "0",
          "AA": "0",
          "AB": "0",
          "AC": "0",
          "AD": "0",
          "AE": "0",
          "AF": "0",
          "AG": "0",
          "AH": "0",
          "AI": "0",
          "AJ": "0",
          "AK": "0",
          "AL": "0",
          "AM": "0",
          "AN": "0",
          "AO": "0",
          "AP": "0",
          "AQ": "0",
          "AR": "0",
          "AS": "0",
          "AT": "0",
          "AU": "0",
          "AV": "0",
          "AW": "0",
          "AX": "0",
          "AY": "1",
          "AZ": "0",
          "BA": "0",
          "BB": "0",
          "BC": "0",
          "BD": "0",
          "BE": "0",
          "BF": "0",
          "BG": "0",
          "BH": "0",
          "BI": "0",
          "BJ": "0",
          "BK": "0",
          "BL": "0",
          "BM": "0",
          "BN": "0",
          "BO": "0",
          "BP": "0",
          "BQ": "0",
          "BR": "0",
          "BS": "0",
          "BT": "0",
          "BU": "0",
          "BV": "0",
          "BW": "0",
          "BX": "0",
          "BY": "0",
          "BZ": "0",
          "CA": "0",
          "CB": "0",
          "CC": "0",
          "CD": "0",
          "CE": "0",
          "CF": "0",
          "CG": "0",
          "CH": "0",
          "CI": "0",
          "CJ": "0",
          "CK": "0",
          "CL": "0",
          "CM": "0",
          "CN": "0",
          "CO": "0",
          "CP": "0"
        },
        {
          "county": "連江縣",
          "institution_code": "111111",
          "institution_name": "測試機構",
          "doctor_id": "doctor333",
          "specialty": "家庭醫學專科",
          "doctor_name": "測試個案",
          "total_cases": "1",
          "active_cases": "0",
          "age3_unclosed": "0",
          "distance_limit": "300",
          "K": "0",
          "L": "0",
          "M": "0",
          "N": "0",
          "O": "0",
          "P": "0",
          "Q": "0",
          "R": "0",
          "S": "0",
          "T": "0",
          "U": "0",
          "V": "0",
          "W": "0",
          "X": "0",
          "Y": "0",
          "Z": "0",
          "AA": "0",
          "AB": "0",
          "AC": "0",
          "AD": "0",
          "AE": "0",
          "AF": "0",
          "AG": "0",
          "AH": "0",
          "AI": "0",
          "AJ": "0",
          "AK": "0",
          "AL": "0",
          "AM": "0",
          "AN": "0",
          "AO": "0",
          "AP": "0",
          "AQ": "0",
          "AR": "0",
          "AS": "0",
          "AT": "0",
          "AU": "0",
          "AV": "0",
          "AW": "0",
          "AX": "0",
          "AY": "0",
          "AZ": "0",
          "BA": "0",
          "BB": "0",
          "BC": "0",
          "BD": "0",
          "BE": "0",
          "BF": "0",
          "BG": "0",
          "BH": "0",
          "BI": "0",
          "BJ": "0",
          "BK": "0",
          "BL": "0",
          "BM": "1",
          "BN": "0",
          "BO": "0",
          "BP": "0",
          "BQ": "0",
          "BR": "0",
          "BS": "0",
          "BT": "0",
          "BU": "0",
          "BV": "0",
          "BW": "0",
          "BX": "0",
          "BY": "0",
          "BZ": "0",
          "CA": "0",
          "CB": "0",
          "CC": "0",
          "CD": "0",
          "CE": "0",
          "CF": "0",
          "CG": "0",
          "CH": "0",
          "CI": "0",
          "CJ": "0",
          "CK": "0",
          "CL": "0",
          "CM": "0",
          "CN": "0",
          "CO": "0",
          "CP": "0"
        },
        {
          "county": "連江縣",
          "institution_code": "111111",
          "institution_name": "測試機構",
          "doctor_id": "000001",
          "specialty": "家庭醫學專科",
          "doctor_name": "新平台測試醫師",
          "total_cases": "8",
          "active_cases": "7",
          "age3_unclosed": "0",
          "distance_limit": "300",
          "K": "0",
          "L": "0",
          "M": "0",
          "N": "0",
          "O": "0",
          "P": "0",
          "Q": "0",
          "R": "0",
          "S": "0",
          "T": "0",
          "U": "0",
          "V": "0",
          "W": "0",
          "X": "0",
          "Y": "0",
          "Z": "0",
          "AA": "0",
          "AB": "0",
          "AC": "0",
          "AD": "0",
          "AE": "0",
          "AF": "0",
          "AG": "0",
          "AH": "0",
          "AI": "0",
          "AJ": "0",
          "AK": "0",
          "AL": "0",
          "AM": "0",
          "AN": "0",
          "AO": "0",
          "AP": "0",
          "AQ": "0",
          "AR": "0",
          "AS": "0",
          "AT": "0",
          "AU": "0",
          "AV": "0",
          "AW": "1",
          "AX": "0",
          "AY": "2",
          "AZ": "0",
          "BA": "1",
          "BB": "0",
          "BC": "1",
          "BD": "0",
          "BE": "0",
          "BF": "0",
          "BG": "1",
          "BH": "0",
          "BI": "1",
          "BJ": "0",
          "BK": "2",
          "BL": "0",
          "BM": "1",
          "BN": "1",
          "BO": "0",
          "BP": "0",
          "BQ": "0",
          "BR": "0",
          "BS": "0",
          "BT": "0",
          "BU": "0",
          "BV": "0",
          "BW": "0",
          "BX": "0",
          "BY": "0",
          "BZ": "0",
          "CA": "0",
          "CB": "1",
          "CC": "0",
          "CD": "0",
          "CE": "0",
          "CF": "0",
          "CG": "0",
          "CH": "0",
          "CI": "0",
          "CJ": "0",
          "CK": "0",
          "CL": "0",
          "CM": "0",
          "CN": "0",
          "CO": "0",
          "CP": "0"
        },
        {
          "county": "連江縣",
          "institution_code": "111111",
          "institution_name": "測試機構",
          "doctor_id": "doctor444",
          "specialty": "兒科專科",
          "doctor_name": "王大明",
          "total_cases": "2",
          "active_cases": "0",
          "age3_unclosed": "0",
          "distance_limit": "300",
          "K": "0",
          "L": "0",
          "M": "0",
          "N": "0",
          "O": "0",
          "P": "0",
          "Q": "0",
          "R": "0",
          "S": "0",
          "T": "0",
          "U": "0",
          "V": "0",
          "W": "0",
          "X": "0",
          "Y": "0",
          "Z": "0",
          "AA": "0",
          "AB": "0",
          "AC": "0",
          "AD": "0",
          "AE": "0",
          "AF": "0",
          "AG": "0",
          "AH": "0",
          "AI": "0",
          "AJ": "0",
          "AK": "0",
          "AL": "0",
          "AM": "0",
          "AN": "0",
          "AO": "0",
          "AP": "0",
          "AQ": "0",
          "AR": "1",
          "AS": "0",
          "AT": "1",
          "AU": "0",
          "AV": "0",
          "AW": "0",
          "AX": "0",
          "AY": "0",
          "AZ": "0",
          "BA": "0",
          "BB": "0",
          "BC": "0",
          "BD": "0",
          "BE": "0",
          "BF": "0",
          "BG": "0",
          "BH": "0",
          "BI": "0",
          "BJ": "0",
          "BK": "0",
          "BL": "0",
          "BM": "0",
          "BN": "0",
          "BO": "0",
          "BP": "0",
          "BQ": "0",
          "BR": "0",
          "BS": "0",
          "BT": "0",
          "BU": "0",
          "BV": "0",
          "BW": "0",
          "BX": "0",
          "BY": "0",
          "BZ": "0",
          "CA": "0",
          "CB": "0",
          "CC": "0",
          "CD": "0",
          "CE": "0",
          "CF": "0",
          "CG": "0",
          "CH": "0",
          "CI": "0",
          "CJ": "0",
          "CK": "0",
          "CL": "0",
          "CM": "0",
          "CN": "0",
          "CO": "0",
          "CP": "0"
        }
      ],
      [
        {
          "seq_no": "21",
          "county": "連江縣",
          "institution_code": "111111",
          "institution_name": "測試機構",
          "doctor_id": "lebron",
          "doctor_name": "游大寓",
          "G": "3",
          "H": "3",
          "I": "4",
          "J": "1",
          "K": "3",
          "L": "3",
          "M": "10",
          "N": "0",
          "O": "3",
          "P": "4",
          "Q": "1",
          "R": "3",
          "S": "8",
          "T": "18",
          "U": "2",
          "V": "1",
          "W": "6",
          "X": "1",
          "Y": "1",
          "Z": "8",
          "AA": "1",
          "AB": "2",
          "AC": "2",
          "AD": "4",
          "AE": "0",
          "AF": "2",
          "AG": "1",
          "AH": "1",
          "AI": "0",
          "AJ": "0",
          "AK": "1",
          "AL": "0",
          "AM": "0",
          "AN": "0",
          "AO": "0"
        },
        {
          "seq_no": "21",
          "county": "連江縣",
          "institution_code": "111111",
          "institution_name": "測試機構",
          "doctor_id": "000000",
          "doctor_name": "彭小恩",
          "G": "0",
          "H": "0",
          "I": "0",
          "J": "0",
          "K": "0",
          "L": "0",
          "M": "6",
          "N": "0",
          "O": "0",
          "P": "0",
          "Q": "0",
          "R": "0",
          "S": "0",
          "T": "1",
          "U": "0",
          "V": "0",
          "W": "1",
          "X": "0",
          "Y": "0",
          "Z": "2",
          "AA": "0",
          "AB": "1",
          "AC": "0",
          "AD": "0",
          "AE": "0",
          "AF": "0",
          "AG": "0",
          "AH": "2",
          "AI": "0",
          "AJ": "0",
          "AK": "0",
          "AL": "0",
          "AM": "0",
          "AN": "0",
          "AO": "0"
        },
        {
          "seq_no": "21",
          "county": "連江縣",
          "institution_code": "111111",
          "institution_name": "測試機構",
          "doctor_id": "doctor222",
          "doctor_name": "測試醫師2",
          "G": "0",
          "H": "0",
          "I": "0",
          "J": "0",
          "K": "0",
          "L": "0",
          "M": "2",
          "N": "0",
          "O": "0",
          "P": "0",
          "Q": "0",
          "R": "0",
          "S": "0",
          "T": "0",
          "U": "0",
          "V": "0",
          "W": "0",
          "X": "0",
          "Y": "0",
          "Z": "0",
          "AA": "0",
          "AB": "0",
          "AC": "0",
          "AD": "1",
          "AE": "0",
          "AF": "0",
          "AG": "0",
          "AH": "0",
          "AI": "0",
          "AJ": "0",
          "AK": "0",
          "AL": "0",
          "AM": "0",
          "AN": "0",
          "AO": "0"
        },
        {
          "seq_no": "21",
          "county": "連江縣",
          "institution_code": "111111",
          "institution_name": "測試機構",
          "doctor_id": "doctor111",
          "doctor_name": "測試醫師1",
          "G": "0",
          "H": "0",
          "I": "0",
          "J": "0",
          "K": "0",
          "L": "0",
          "M": "0",
          "N": "1",
          "O": "0",
          "P": "0",
          "Q": "0",
          "R": "1",
          "S": "1",
          "T": "1",
          "U": "0",
          "V": "1",
          "W": "1",
          "X": "0",
          "Y": "0",
          "Z": "0",
          "AA": "0",
          "AB": "0",
          "AC": "0",
          "AD": "0",
          "AE": "0",
          "AF": "0",
          "AG": "0",
          "AH": "0",
          "AI": "0",
          "AJ": "0",
          "AK": "0",
          "AL": "0",
          "AM": "0",
          "AN": "0",
          "AO": "0"
        },
        {
          "seq_no": "21",
          "county": "連江縣",
          "institution_code": "1111111",
          "institution_name": "測試機構2",
          "doctor_id": "doctor111",
          "doctor_name": "測試醫師1",
          "G": "0",
          "H": "0",
          "I": "0",
          "J": "0",
          "K": "0",
          "L": "0",
          "M": "0",
          "N": "0",
          "O": "0",
          "P": "0",
          "Q": "0",
          "R": "0",
          "S": "0",
          "T": "1",
          "U": "0",
          "V": "0",
          "W": "0",
          "X": "0",
          "Y": "0",
          "Z": "0",
          "AA": "0",
          "AB": "0",
          "AC": "0",
          "AD": "0",
          "AE": "0",
          "AF": "0",
          "AG": "0",
          "AH": "0",
          "AI": "0",
          "AJ": "0",
          "AK": "0",
          "AL": "0",
          "AM": "0",
          "AN": "0",
          "AO": "0"
        },
        {
          "seq_no": "21",
          "county": "連江縣",
          "institution_code": "111111",
          "institution_name": "測試機構",
          "doctor_id": "doctor333",
          "doctor_name": "測試個案",
          "G": "0",
          "H": "0",
          "I": "0",
          "J": "0",
          "K": "0",
          "L": "0",
          "M": "0",
          "N": "0",
          "O": "0",
          "P": "0",
          "Q": "0",
          "R": "0",
          "S": "0",
          "T": "0",
          "U": "0",
          "V": "0",
          "W": "0",
          "X": "0",
          "Y": "0",
          "Z": "0",
          "AA": "1",
          "AB": "0",
          "AC": "0",
          "AD": "0",
          "AE": "0",
          "AF": "0",
          "AG": "0",
          "AH": "0",
          "AI": "0",
          "AJ": "0",
          "AK": "0",
          "AL": "0",
          "AM": "0",
          "AN": "0",
          "AO": "0"
        },
        {
          "seq_no": "21",
          "county": "連江縣",
          "institution_code": "111111",
          "institution_name": "測試機構",
          "doctor_id": "000001",
          "doctor_name": "新平台測試醫師",
          "G": "0",
          "H": "0",
          "I": "0",
          "J": "0",
          "K": "0",
          "L": "1",
          "M": "1",
          "N": "0",
          "O": "0",
          "P": "0",
          "Q": "0",
          "R": "0",
          "S": "0",
          "T": "2",
          "U": "0",
          "V": "1",
          "W": "0",
          "X": "0",
          "Y": "0",
          "Z": "1",
          "AA": "0",
          "AB": "1",
          "AC": "0",
          "AD": "0",
          "AE": "1",
          "AF": "1",
          "AG": "1",
          "AH": "2",
          "AI": "0",
          "AJ": "0",
          "AK": "0",
          "AL": "0",
          "AM": "0",
          "AN": "0",
          "AO": "0"
        },
        {
          "seq_no": "21",
          "county": "連江縣",
          "institution_code": "111111",
          "institution_name": "測試機構",
          "doctor_id": "doctor444",
          "doctor_name": "王大明",
          "G": "0",
          "H": "0",
          "I": "0",
          "J": "0",
          "K": "0",
          "L": "0",
          "M": "0",
          "N": "0",
          "O": "0",
          "P": "0",
          "Q": "0",
          "R": "0",
          "S": "0",
          "T": "0",
          "U": "0",
          "V": "0",
          "W": "1",
          "X": "1",
          "Y": "0",
          "Z": "0",
          "AA": "0",
          "AB": "0",
          "AC": "0",
          "AD": "0",
          "AE": "0",
          "AF": "0",
          "AG": "0",
          "AH": "0",
          "AI": "0",
          "AJ": "0",
          "AK": "0",
          "AL": "0",
          "AM": "0",
          "AN": "0",
          "AO": "0"
        }
      ]
    ]
  } else if (type === 'R02') {
    res.obj =
      [
        {
          "seq_no": "1",
          "county": "連江縣",
          "institution_code": "111111",
          "institution_name": "測試機構",
          "doctor_id": "lebron",
          "doctor_name": "游大寓",
          "G": "80",
          "H": "3",
          "I": "4",
          "J": "1",
          "K": "3",
          "L": "3",
          "M": "10",
        },
        {
          "seq_no": "2",
          "county": "連江縣",
          "institution_code": "111111",
          "institution_name": "測試機構",
          "doctor_id": "000000",
          "doctor_name": "彭小恩",
          "G": "50",
          "H": "0",
          "I": "0",
          "J": "0",
          "K": "0",
          "L": "0",
          "M": "6"
        }
      ]
  } else if (type === 'R03') {
    res.obj = [
      {
        "seq_no": "21",
        "county": "連江縣",
        "area": "東引鄉",
        "hosp_status": "On",
        "hosp_code": "2391040012",
        "hosp_name": "東引衛生所",
        "hosp_address": "212連江縣東引鄉",
        "H": 0,
        "I": 1,
        "J": 1,
        "K": 2,
        "L": 0,
        "M": 0
      },
      {
        "seq_no": "21",
        "county": "連江縣",
        "area": "南竿鄉",
        "hosp_status": "On",
        "hosp_code": "0291010010",
        "hosp_name": "連江縣立醫院",
        "hosp_address": "復興村217號",
        "H": 1,
        "I": 1,
        "J": 0,
        "K": 2,
        "L": 10,
        "M": 30
      },
      {
        "seq_no": "21",
        "county": "連江縣",
        "area": "莒光鄉",
        "hosp_status": "On",
        "hosp_code": "2391030026",
        "hosp_name": "東莒衛生所",
        "hosp_address": "東莒",
        "H": 1,
        "I": 0,
        "J": 0,
        "K": 1,
        "L": 1,
        "M": 3
      },
      {
        "seq_no": "21",
        "county": "連江縣",
        "area": "莒光鄉",
        "hosp_status": "On",
        "hosp_code": "2391030016",
        "hosp_name": "西莒衛生所",
        "hosp_address": "西莒",
        "H": 0,
        "I": 0,
        "J": 1,
        "K": 1,
        "L": 1,
        "M": 0
      },
      {
        "seq_no": "21",
        "county": "連江縣",
        "area": "南竿鄉",
        "hosp_status": "On",
        "hosp_code": "111111",
        "hosp_name": "測試機構",
        "hosp_address": "123",
        "H": 2,
        "I": 2,
        "J": 1,
        "K": 5,
        "L": 49,
        "M": 51
      },
      {
        "seq_no": "21",
        "county": "連江縣",
        "area": "南竿鄉",
        "hosp_status": "Off",
        "hosp_code": "1111111",
        "hosp_name": "測試機構2",
        "hosp_address": "123號",
        "H": 0,
        "I": 0,
        "J": 1,
        "K": 1,
        "L": 0,
        "M": 1
      },
      {
        "seq_no": "21",
        "county": "連江縣",
        "area": "南竿鄉",
        "hosp_status": "Off",
        "hosp_code": "11223344",
        "hosp_name": "管理中心測試院所",
        "hosp_address": "南港路",
        "H": 0,
        "I": 0,
        "J": 0,
        "K": 0,
        "L": 0,
        "M": 0
      },
      {
        "seq_no": "21",
        "county": "連江縣",
        "area": "北竿鄉",
        "hosp_status": "On",
        "hosp_code": "2391020010",
        "hosp_name": "北竿鄉衛生所",
        "hosp_address": "塘岐村281-6號",
        "H": 1,
        "I": 1,
        "J": 0,
        "K": 2,
        "L": 8,
        "M": 18
      },
      {
        "seq_no": "21",
        "county": "連江縣",
        "area": "南竿鄉",
        "hosp_status": "On",
        "hosp_code": "222222",
        "hosp_name": "大安診所",
        "hosp_address": "中山南路",
        "H": 0,
        "I": 1,
        "J": 0,
        "K": 1,
        "L": 0,
        "M": 0
      }
    ];
  } else if (type === 'R04') {
    res.obj = [{
      "No": 21,
      "County": "連江縣",
      "InstitutionCode": "111111",
      "Hospital": "測試機構",
      "DoctorAccount": "doctor111",
      "DoctorName": "測試醫師1",
      "G": "指定收案",
      "H": "1",
      "I": "1",
      "J": "1",
      "K": null,
      "L": "1",
      "M": "1",
      "N": "(其他備註說明)",
      "O": "123",
      "P": "456",
      "Q": "黃美美",
      "R": "T282747250",
      "S": "女",
      "T": "113/01/01",
      "U": "1Y/7M/27D",
      "V": "113/05/28",
      "W": "0Y/4M/27D",
      "X": "113/11/21",
      "Y": "0Y/10M/21D",
      "Z": "0",
      "AA": "0",
      "AB": "0",
      "AC": "0",
      "AD": "0",
      "AE": "0",
      "AF": "0",
      "AG": "0",
      "AH": "0",
      "AI": "0",
      "AJ": "0",
      "AK": "0",
      "AL": "0"
    },
    {
      "No": 21,
      "County": "連江縣",
      "InstitutionCode": "111111",
      "Hospital": "測試機構",
      "DoctorAccount": "doctor111",
      "DoctorName": "測試醫師1",
      "G": "指定收案",
      "H": null,
      "I": "1",
      "J": "1",
      "K": null,
      "L": null,
      "M": null,
      "N": null,
      "O": null,
      "P": null,
      "Q": "王大名",
      "R": "A158915808",
      "S": "男",
      "T": "112/06/01",
      "U": "2Y/2M/26D",
      "V": "113/05/28",
      "W": "0Y/11M/26D",
      "X": "113/11/21",
      "Y": "1Y/5M/20D",
      "Z": "0",
      "AA": "0",
      "AB": "0",
      "AC": "0",
      "AD": "0",
      "AE": "0",
      "AF": "0",
      "AG": "0",
      "AH": "0",
      "AI": "0",
      "AJ": "0",
      "AK": "0",
      "AL": "0"
    },
    {
      "No": 21,
      "County": "連江縣",
      "InstitutionCode": "1111111",
      "Hospital": "測試機構2",
      "DoctorAccount": "doctor111",
      "DoctorName": "測試醫師1",
      "G": "一般收案",
      "H": null,
      "I": null,
      "J": null,
      "K": null,
      "L": null,
      "M": null,
      "N": null,
      "O": null,
      "P": null,
      "Q": "A117166201",
      "R": "A117166201",
      "S": "男",
      "T": "114/01/01",
      "U": "0Y/7M/27D",
      "V": "114/05/27",
      "W": "0Y/4M/26D",
      "X": null,
      "Y": null,
      "Z": "0",
      "AA": "0",
      "AB": "0",
      "AC": "0",
      "AD": "0",
      "AE": "0",
      "AF": "0",
      "AG": "0",
      "AH": "0",
      "AI": "0",
      "AJ": "0",
      "AK": "0",
      "AL": "0"
    }];
  } else if (type === 'R05') {
    res.obj = [
      [
        {
          "id": "21",
          "city_county": "連江縣",
          "facility_code": "111111",
          "facility_name": "測試機構",
          "doctor_account": "000000",
          "doctor_name": "彭小恩",
          "report_dev_delay_date": "2025/7/17",
          "child_name": "劉OO",
          "id_number": "F127409683",
          "gender": "男",
          "birth_date": "2025/7/12",
          "age_at_report": "0Y/1M/16D",
          "M": "一般收案",
          "N": "",
          "O": "",
          "P": "",
          "Q": "",
          "R": "",
          "S": "",
          "T": "",
          "U": "",
          "V": "",
          "W": "2025/7/20",
          "X": "0Y/1M/8D",
          "Y": "",
          "Z": "",
          "AA": ""
        }
      ],
      [
        {
          "id": "21",
          "city_county": "連江縣",
          "facility_code": "111111",
          "facility_name": "測試機構",
          "doctor_account": "lebron",
          "doctor_name": "游大寓",
          "child_protection_report_date": "2025/6/12",
          "H": "0",
          "I": "0",
          "J": "",
          "K": "姓名(修改範例)",
          "L": "A173603578",
          "M": "男",
          "N": "2025/1/1",
          "O": "0Y/7M/27D",
          "P": "指定收案",
          "Q": "",
          "R": "1",
          "S": "1",
          "T": "",
          "U": "1",
          "V": "",
          "W": "",
          "X": "",
          "Y": "",
          "Z": "2025/6/3",
          "AA": "0Y/2M/24D"
        },
        {
          "id": "21",
          "city_county": "連江縣",
          "facility_code": "111111",
          "facility_name": "測試機構",
          "doctor_account": "doctor333",
          "doctor_name": "測試個案",
          "child_protection_report_date": "2025/4/25",
          "H": "1",
          "I": "0",
          "J": "",
          "K": "王大明",
          "L": "A109822950",
          "M": "男",
          "N": "2024/1/1",
          "O": "1Y/7M/27D",
          "P": "一般收案",
          "Q": "",
          "R": "",
          "S": "",
          "T": "",
          "U": "",
          "V": "",
          "W": "",
          "X": "",
          "Y": "",
          "Z": "2024/12/6",
          "AA": "0Y/2M/28D"
        },
        {
          "id": "21",
          "city_county": "連江縣",
          "facility_code": "111111",
          "facility_name": "測試機構",
          "doctor_account": "000000",
          "doctor_name": "彭小恩",
          "child_protection_report_date": "2025/7/20",
          "H": "0",
          "I": "1",
          "J": "",
          "K": "劉OO",
          "L": "F127409683",
          "M": "男",
          "N": "2025/7/12",
          "O": "0Y/1M/16D",
          "P": "一般收案",
          "Q": "",
          "R": "",
          "S": "",
          "T": "",
          "U": "",
          "V": "",
          "W": "",
          "X": "",
          "Y": "",
          "Z": "2025/7/20",
          "AA": "0Y/1M/8D"
        }
      ],
      [
        {
          "id": "21",
          "city_county": "連江縣",
          "facility_code": "111111",
          "facility_name": "測試機構",
          "doctor_account": "lebron",
          "doctor_name": "游大寓",
          "G": "一般收案",
          "H": "",
          "I": "",
          "J": "",
          "K": "",
          "L": "",
          "M": "",
          "N": "",
          "O": "",
          "P": "",
          "Q": "王曉明",
          "R": "A153408040",
          "S": "男",
          "T": "2025/1/1",
          "U": "0Y/7M/27D",
          "V": "2025/6/3",
          "W": "0Y/2M/24D",
          "X": "2025/6/19",
          "Y": "1",
          "Z": "",
          "AA": "",
          "AB": "V",
          "AC": ""
        },
        {
          "id": "21",
          "city_county": "連江縣",
          "facility_code": "111111",
          "facility_name": "測試機構",
          "doctor_account": "lebron",
          "doctor_name": "游大寓",
          "G": "一般收案",
          "H": "",
          "I": "",
          "J": "",
          "K": "",
          "L": "",
          "M": "",
          "N": "",
          "O": "",
          "P": "",
          "Q": "王曉明",
          "R": "A153408040",
          "S": "男",
          "T": "2025/1/1",
          "U": "0Y/7M/27D",
          "V": "2025/6/3",
          "W": "0Y/2M/24D",
          "X": "2025/6/5",
          "Y": "3",
          "Z": "",
          "AA": "",
          "AB": "V",
          "AC": ""
        },
        {
          "id": "21",
          "city_county": "連江縣",
          "facility_code": "111111",
          "facility_name": "測試機構",
          "doctor_account": "lebron",
          "doctor_name": "游大寓",
          "G": "一般收案",
          "H": "",
          "I": "",
          "J": "",
          "K": "",
          "L": "",
          "M": "",
          "N": "",
          "O": "",
          "P": "",
          "Q": "0603測試個案_2",
          "R": "A109640565",
          "S": "男",
          "T": "2025/1/1",
          "U": "0Y/7M/27D",
          "V": "2025/6/3",
          "W": "0Y/2M/24D",
          "X": "2025/6/3",
          "Y": "3",
          "Z": "備註文字範例",
          "AA": "",
          "AB": "V",
          "AC": ""
        },
        {
          "id": "21",
          "city_county": "連江縣",
          "facility_code": "111111",
          "facility_name": "測試機構",
          "doctor_account": "lebron",
          "doctor_name": "游大寓",
          "G": "一般收案",
          "H": "",
          "I": "",
          "J": "",
          "K": "",
          "L": "",
          "M": "",
          "N": "",
          "O": "",
          "P": "",
          "Q": "測試個案0512",
          "R": "",
          "S": "男",
          "T": "2025/1/1",
          "U": "0Y/7M/27D",
          "V": "2025/5/12",
          "W": "0Y/3M/16D",
          "X": "2025/5/27",
          "Y": "1",
          "Z": "",
          "AA": "",
          "AB": "V",
          "AC": ""
        },
        {
          "id": "21",
          "city_county": "連江縣",
          "facility_code": "111111",
          "facility_name": "測試機構",
          "doctor_account": "lebron",
          "doctor_name": "游大寓",
          "G": "一般收案",
          "H": "",
          "I": "",
          "J": "",
          "K": "",
          "L": "",
          "M": "",
          "N": "",
          "O": "",
          "P": "",
          "Q": "王大明",
          "R": "A133730201",
          "S": "男",
          "T": "2025/1/1",
          "U": "0Y/7M/27D",
          "V": "2025/1/1",
          "W": "0Y/7M/27D",
          "X": "2025/4/9",
          "Y": "1",
          "Z": "",
          "AA": "V",
          "AB": "",
          "AC": ""
        },
        {
          "id": "21",
          "city_county": "連江縣",
          "facility_code": "111111",
          "facility_name": "測試機構",
          "doctor_account": "lebron",
          "doctor_name": "游大寓",
          "G": "指定收案",
          "H": "",
          "I": "",
          "J": "1",
          "K": "",
          "L": "1",
          "M": "1",
          "N": "",
          "O": "",
          "P": "",
          "Q": "指定個案_0528-2",
          "R": "A120476323",
          "S": "男",
          "T": "2025/1/1",
          "U": "0Y/7M/27D",
          "V": "2025/4/1",
          "W": "0Y/4M/26D",
          "X": "2025/4/5",
          "Y": "2",
          "Z": "",
          "AA": "V",
          "AB": "",
          "AC": ""
        },
        {
          "id": "21",
          "city_county": "連江縣",
          "facility_code": "111111",
          "facility_name": "測試機構",
          "doctor_account": "lebron",
          "doctor_name": "游大寓",
          "G": "指定收案",
          "H": "",
          "I": "",
          "J": "1",
          "K": "",
          "L": "",
          "M": "",
          "N": "",
          "O": "",
          "P": "",
          "Q": "社會安全網_測試個案",
          "R": "A148164700",
          "S": "男",
          "T": "2022/6/8",
          "U": "3Y/2M/19D",
          "V": "2024/9/25",
          "W": "0Y/3M/28D",
          "X": "2024/12/20",
          "Y": "1",
          "Z": "",
          "AA": "",
          "AB": "",
          "AC": "V"
        },
        {
          "id": "21",
          "city_county": "連江縣",
          "facility_code": "111111",
          "facility_name": "測試機構",
          "doctor_account": "lebron",
          "doctor_name": "游大寓",
          "G": "指定收案",
          "H": "1",
          "I": "1",
          "J": "",
          "K": "1",
          "L": "1",
          "M": "1",
          "N": "",
          "O": "",
          "P": "",
          "Q": "0925測試個案",
          "R": "A186346368",
          "S": "男",
          "T": "2024/10/9",
          "U": "0Y/10M/19D",
          "V": "2024/11/25",
          "W": "0Y/2M/9D",
          "X": "2024/11/18",
          "Y": "1",
          "Z": "",
          "AA": "",
          "AB": "V",
          "AC": ""
        },
        {
          "id": "21",
          "city_county": "連江縣",
          "facility_code": "111111",
          "facility_name": "測試機構",
          "doctor_account": "lebron",
          "doctor_name": "游大寓",
          "G": "指定收案",
          "H": "1",
          "I": "1",
          "J": "",
          "K": "1",
          "L": "1",
          "M": "1",
          "N": "",
          "O": "",
          "P": "",
          "Q": "0925測試個案",
          "R": "A186346368",
          "S": "男",
          "T": "2024/10/9",
          "U": "0Y/10M/19D",
          "V": "2024/11/25",
          "W": "0Y/2M/9D",
          "X": "2024/11/17",
          "Y": "4",
          "Z": "",
          "AA": "",
          "AB": "V",
          "AC": ""
        },
        {
          "id": "21",
          "city_county": "連江縣",
          "facility_code": "111111",
          "facility_name": "測試機構",
          "doctor_account": "lebron",
          "doctor_name": "游大寓",
          "G": "指定收案",
          "H": "1",
          "I": "1",
          "J": "",
          "K": "1",
          "L": "1",
          "M": "1",
          "N": "",
          "O": "",
          "P": "",
          "Q": "0925測試個案",
          "R": "A186346368",
          "S": "男",
          "T": "2024/10/9",
          "U": "0Y/10M/19D",
          "V": "2024/11/25",
          "W": "0Y/2M/9D",
          "X": "2024/11/16",
          "Y": "1",
          "Z": "",
          "AA": "",
          "AB": "V",
          "AC": ""
        },
        {
          "id": "21",
          "city_county": "連江縣",
          "facility_code": "111111",
          "facility_name": "測試機構",
          "doctor_account": "lebron",
          "doctor_name": "游大寓",
          "G": "指定收案",
          "H": "1",
          "I": "1",
          "J": "",
          "K": "1",
          "L": "1",
          "M": "1",
          "N": "",
          "O": "",
          "P": "",
          "Q": "0925測試個案",
          "R": "A186346368",
          "S": "男",
          "T": "2024/10/9",
          "U": "0Y/10M/19D",
          "V": "2024/11/25",
          "W": "0Y/2M/9D",
          "X": "2024/11/15",
          "Y": "1",
          "Z": "",
          "AA": "",
          "AB": "V",
          "AC": ""
        },
        {
          "id": "21",
          "city_county": "連江縣",
          "facility_code": "111111",
          "facility_name": "測試機構",
          "doctor_account": "lebron",
          "doctor_name": "游大寓",
          "G": "指定收案",
          "H": "1",
          "I": "1",
          "J": "",
          "K": "1",
          "L": "1",
          "M": "1",
          "N": "",
          "O": "",
          "P": "",
          "Q": "0925測試個案",
          "R": "A186346368",
          "S": "男",
          "T": "2024/10/9",
          "U": "0Y/10M/19D",
          "V": "2024/11/25",
          "W": "0Y/2M/9D",
          "X": "2024/11/14",
          "Y": "1",
          "Z": "",
          "AA": "",
          "AB": "V",
          "AC": ""
        },
        {
          "id": "21",
          "city_county": "連江縣",
          "facility_code": "111111",
          "facility_name": "測試機構",
          "doctor_account": "lebron",
          "doctor_name": "游大寓",
          "G": "指定收案",
          "H": "1",
          "I": "1",
          "J": "",
          "K": "1",
          "L": "1",
          "M": "1",
          "N": "",
          "O": "",
          "P": "",
          "Q": "0925測試個案",
          "R": "A186346368",
          "S": "男",
          "T": "2024/10/9",
          "U": "0Y/10M/19D",
          "V": "2024/11/25",
          "W": "0Y/2M/9D",
          "X": "2024/11/13",
          "Y": "1",
          "Z": "",
          "AA": "",
          "AB": "V",
          "AC": ""
        },
        {
          "id": "21",
          "city_county": "連江縣",
          "facility_code": "111111",
          "facility_name": "測試機構",
          "doctor_account": "lebron",
          "doctor_name": "游大寓",
          "G": "指定收案",
          "H": "1",
          "I": "1",
          "J": "",
          "K": "1",
          "L": "1",
          "M": "1",
          "N": "",
          "O": "",
          "P": "",
          "Q": "0925測試個案",
          "R": "A186346368",
          "S": "男",
          "T": "2024/10/9",
          "U": "0Y/10M/19D",
          "V": "2024/11/25",
          "W": "0Y/2M/9D",
          "X": "2024/11/12",
          "Y": "1",
          "Z": "",
          "AA": "",
          "AB": "V",
          "AC": ""
        },
        {
          "id": "21",
          "city_county": "連江縣",
          "facility_code": "111111",
          "facility_name": "測試機構",
          "doctor_account": "lebron",
          "doctor_name": "游大寓",
          "G": "指定收案",
          "H": "",
          "I": "",
          "J": "1",
          "K": "",
          "L": "",
          "M": "",
          "N": "",
          "O": "",
          "P": "",
          "Q": "社會安全網_測試個案",
          "R": "A148164700",
          "S": "男",
          "T": "2022/6/8",
          "U": "3Y/2M/19D",
          "V": "2024/9/25",
          "W": "0Y/3M/28D",
          "X": "2024/11/10",
          "Y": "1",
          "Z": "",
          "AA": "",
          "AB": "V",
          "AC": ""
        },
        {
          "id": "21",
          "city_county": "連江縣",
          "facility_code": "111111",
          "facility_name": "測試機構",
          "doctor_account": "lebron",
          "doctor_name": "游大寓",
          "G": "指定收案",
          "H": "",
          "I": "",
          "J": "",
          "K": "",
          "L": "",
          "M": "1",
          "N": "",
          "O": "",
          "P": "123",
          "Q": "測試個案_0830_4",
          "R": "A131399435",
          "S": "男",
          "T": "2024/1/1",
          "U": "1Y/7M/27D",
          "V": "2024/5/29",
          "W": "0Y/9M/6D",
          "X": "2024/5/29",
          "Y": "1",
          "Z": "",
          "AA": "",
          "AB": "V",
          "AC": ""
        },
        {
          "id": "21",
          "city_county": "連江縣",
          "facility_code": "111111",
          "facility_name": "測試機構",
          "doctor_account": "000001",
          "doctor_name": "新平台測試醫師",
          "G": "一般收案",
          "H": "",
          "I": "",
          "J": "",
          "K": "",
          "L": "",
          "M": "",
          "N": "",
          "O": "",
          "P": "",
          "Q": "劉OO之兒",
          "R": "",
          "S": "男",
          "T": "2024/1/1",
          "U": "1Y/7M/27D",
          "V": "2025/2/21",
          "W": "0Y/6M/4D",
          "X": "2025/2/21",
          "Y": "1",
          "Z": "",
          "AA": "",
          "AB": "V",
          "AC": ""
        },
        {
          "id": "21",
          "city_county": "連江縣",
          "facility_code": "111111",
          "facility_name": "測試機構",
          "doctor_account": "000000",
          "doctor_name": "彭小恩",
          "G": "一般收案",
          "H": "",
          "I": "",
          "J": "",
          "K": "",
          "L": "",
          "M": "",
          "N": "",
          "O": "",
          "P": "",
          "Q": "寶寶0120",
          "R": "B172689922",
          "S": "男",
          "T": "2025/1/20",
          "U": "0Y/7M/8D",
          "V": "2025/1/20",
          "W": "0Y/7M/8D",
          "X": "2025/7/18",
          "Y": "1",
          "Z": "test",
          "AA": "",
          "AB": "V",
          "AC": ""
        },
        {
          "id": "21",
          "city_county": "連江縣",
          "facility_code": "111111",
          "facility_name": "測試機構",
          "doctor_account": "000000",
          "doctor_name": "彭小恩",
          "G": "一般收案",
          "H": "",
          "I": "",
          "J": "",
          "K": "",
          "L": "",
          "M": "",
          "N": "",
          "O": "",
          "P": "",
          "Q": "劉OO",
          "R": "F127409683",
          "S": "男",
          "T": "2025/7/12",
          "U": "0Y/1M/16D",
          "V": "2025/7/20",
          "W": "0Y/1M/8D",
          "X": "2025/7/18",
          "Y": "1",
          "Z": "",
          "AA": "",
          "AB": "",
          "AC": "V"
        },
        {
          "id": "21",
          "city_county": "連江縣",
          "facility_code": "111111",
          "facility_name": "測試機構",
          "doctor_account": "000000",
          "doctor_name": "彭小恩",
          "G": "一般收案",
          "H": "",
          "I": "",
          "J": "",
          "K": "",
          "L": "",
          "M": "",
          "N": "",
          "O": "",
          "P": "",
          "Q": "寶寶0120",
          "R": "B172689922",
          "S": "男",
          "T": "2025/1/20",
          "U": "0Y/7M/8D",
          "V": "2025/1/20",
          "W": "0Y/7M/8D",
          "X": "2025/6/20",
          "Y": "1",
          "Z": "",
          "AA": "",
          "AB": "V",
          "AC": ""
        }
      ]
    ];
  } else if (type === 'R06') {
    res.obj = [
      {
        "session_no": 1,
        "city_county": "臺中市",
        "district": "中區",
        "facility_code": "111111",
        "doctor_facility": "測試機構",
        "doctor_name": "游大寓",
        "doctor_account": "lebron",
        "execution_date": "2025/6/20",
        "time": "10:00~12:00",
        "J": 1,
        "K": 0,
        "L": 1,
        "M": "",
        "N": "0620團體衛教紀錄表範例",
        "O": 50,
        "P": "1",
        "Q": "0",
        "R": "1",
        "S": "0",
        "T": "0",
        "U": "0",
        "V": "0",
        "W": "",
        "X": "1",
        "Y": "0",
        "Z": "1",
        "AA": "0",
        "AB": "",
        "AC": "0"
      },
      {
        "session_no": 2,
        "city_county": "臺中市",
        "district": "中區",
        "facility_code": "111111",
        "doctor_facility": "測試機構",
        "doctor_name": "游大寓",
        "doctor_account": "lebron",
        "execution_date": "2025/6/4",
        "time": "11:00~12:00",
        "J": 0,
        "K": 1,
        "L": 0,
        "M": "",
        "N": "0619團體衛教範例",
        "O": 50,
        "P": "1",
        "Q": "0",
        "R": "1",
        "S": "0",
        "T": "0",
        "U": "0",
        "V": "0",
        "W": "",
        "X": "1",
        "Y": "1",
        "Z": "0",
        "AA": "0",
        "AB": "",
        "AC": "0"
      },
      {
        "session_no": 3,
        "city_county": "雲林縣",
        "district": "斗南鎮",
        "facility_code": "111111",
        "doctor_facility": "測試機構",
        "doctor_name": "游大寓",
        "doctor_account": "lebron",
        "execution_date": "2025/6/3",
        "time": "10:00~12:00",
        "J": 1,
        "K": 0,
        "L": 1,
        "M": "",
        "N": "OOO0603",
        "O": 50,
        "P": "1",
        "Q": "0",
        "R": "0",
        "S": "1",
        "T": "0",
        "U": "0",
        "V": "0",
        "W": "",
        "X": "0",
        "Y": "1",
        "Z": "0",
        "AA": "0",
        "AB": "",
        "AC": "0"
      },
      {
        "session_no": 4,
        "city_county": "臺中市",
        "district": "中區",
        "facility_code": "111111",
        "doctor_facility": "測試機構",
        "doctor_name": "游大寓",
        "doctor_account": "lebron",
        "execution_date": "2025/5/28",
        "time": "08:00~10:00",
        "J": 1,
        "K": 0,
        "L": 0,
        "M": "",
        "N": "OOO",
        "O": 50,
        "P": "1",
        "Q": "0",
        "R": "0",
        "S": "1",
        "T": "0",
        "U": "0",
        "V": "0",
        "W": "",
        "X": "1",
        "Y": "0",
        "Z": "1",
        "AA": "0",
        "AB": "",
        "AC": "0"
      },
      {
        "session_no": 5,
        "city_county": "連江縣",
        "district": "南竿鄉",
        "facility_code": "111111",
        "doctor_facility": "測試機構",
        "doctor_name": "新平台測試醫師",
        "doctor_account": "000001",
        "execution_date": "2025/3/1",
        "time": "10:00~12:00",
        "J": 1,
        "K": 0,
        "L": 0,
        "M": "",
        "N": "嬰幼兒",
        "O": 50,
        "P": "1",
        "Q": "1",
        "R": "0",
        "S": "0",
        "T": "0",
        "U": "0",
        "V": "1",
        "W": "",
        "X": "1",
        "Y": "1",
        "Z": "0",
        "AA": "0",
        "AB": "",
        "AC": "0"
      },
      {
        "session_no": 6,
        "city_county": "雲林縣",
        "district": "斗南鎮",
        "facility_code": "111111",
        "doctor_facility": "測試機構",
        "doctor_name": "游大寓",
        "doctor_account": "lebron",
        "execution_date": "2025/1/15",
        "time": "17:00~00:00",
        "J": 1,
        "K": 0,
        "L": 0,
        "M": "",
        "N": "123",
        "O": 123,
        "P": "0",
        "Q": "0",
        "R": "0",
        "S": "0",
        "T": "0",
        "U": "0",
        "V": "1",
        "W": "123",
        "X": "0",
        "Y": "0",
        "Z": "1",
        "AA": "0",
        "AB": "",
        "AC": "0"
      },
      {
        "session_no": 7,
        "city_county": "雲林縣",
        "district": "斗南鎮",
        "facility_code": "111111",
        "doctor_facility": "測試機構",
        "doctor_name": "游大寓",
        "doctor_account": "lebron",
        "execution_date": "2025/1/8",
        "time": "00:00~00:00",
        "J": 0,
        "K": 0,
        "L": 1,
        "M": "",
        "N": "123",
        "O": 123,
        "P": "0",
        "Q": "0",
        "R": "0",
        "S": "0",
        "T": "0",
        "U": "0",
        "V": "0",
        "W": "123",
        "X": "0",
        "Y": "0",
        "Z": "0",
        "AA": "1",
        "AB": "123",
        "AC": "1"
      }
    ];
  } else if (type === 'R07') {
    res.obj = [
      {
        "city_county": "連江縣",
        "B": "66",
        "C": "20",
        "D": "7",
        "E": "39",
        "F": "33",
        "G": "6",
        "H": "3",
        "I": "24",
        "J": "58",
        "K": "2",
        "L": "10",
        "M": "46",
        "N": "41",
        "O": "2",
        "P": "6",
        "Q": "33",
        "R": "10",
        "S": "0",
        "T": "4",
        "U": "6",
        "V": "70",
        "W": "1",
        "X": "12",
        "Y": "57"
      }
    ];
  } else if (type === 'R08') {
    res.obj = [
      {
        "city_county": "連江縣",
        "B": 95,
        "C": 0,
        "D": 8,
        "E": 95,
        "F": 0,
        "G": 0,
        "H": "100%",
        "I": 0,
        "J": 1,
        "K": 0,
        "L": 1,
        "M": 0,
        "N": "100%",
        "O": 0,
        "P": 96,
        "Q": "100%"
      }
    ];
  } else if (type === 'R09') {
    res.obj = [
      {
        "col_A": "彭小恩",
        "doctor_account": "000000",
        "C": "03",
        "D": "112/06/30",
        "E": "113/12/11",
        "F": "111111",
        "G": "測試機構",
        "H": "衛生局(測試)"
      },
      {
        "col_A": "牛XX",
        "doctor_account": "060304",
        "C": "02",
        "D": "111/04/20",
        "E": "112/04/13",
        "F": "222222",
        "G": "大安診所",
        "H": "雲林縣衛生局"
      },
      {
        "col_A": "0611信件測試",
        "doctor_account": "0611test",
        "C": "01",
        "D": "110/06/11",
        "E": "112/04/25",
        "F": "111111",
        "G": "測試機構",
        "H": ""
      },
      {
        "col_A": "0615信件測試",
        "doctor_account": "0615test",
        "C": "02",
        "D": "110/06/15",
        "E": "111/12/15",
        "F": "111111",
        "G": "測試機構",
        "H": ""
      },
      {
        "col_A": "07210721",
        "doctor_account": "07210721",
        "C": "02",
        "D": "112/07/21",
        "E": "112/09/07",
        "F": "1111111",
        "G": "測試機構2",
        "H": ""
      },
      {
        "col_A": "張小山",
        "doctor_account": "098789",
        "C": "01",
        "D": "112/04/25",
        "E": "112/05/05",
        "F": "111111",
        "G": "測試機構",
        "H": ""
      },
      {
        "col_A": "張小山",
        "doctor_account": "098789",
        "C": "01",
        "D": "110/06/04",
        "E": "112/04/25",
        "F": "111111",
        "G": "測試機構",
        "H": "衛生局(測試)"
      },
      {
        "col_A": "gk4g4",
        "doctor_account": "12345666",
        "C": "01",
        "D": "110/06/04",
        "E": "112/04/10",
        "F": "111111",
        "G": "測試機構",
        "H": ""
      },
      {
        "col_A": "0609信件測試",
        "doctor_account": "12345777",
        "C": "01",
        "D": "110/06/09",
        "E": "112/04/25",
        "F": "111111",
        "G": "測試機構",
        "H": ""
      },
      {
        "col_A": "ChangWT",
        "doctor_account": "998801",
        "C": "01",
        "D": "111/12/13",
        "E": "112/06/19",
        "F": "111111",
        "G": "測試機構",
        "H": ""
      },
      {
        "col_A": "ChangWT",
        "doctor_account": "998801",
        "C": "01",
        "D": "110/06/04",
        "E": "111/12/13",
        "F": "111111",
        "G": "測試機構",
        "H": "衛生局(測試)"
      },
      {
        "col_A": "測試醫師0109",
        "doctor_account": "doc0109",
        "C": "01",
        "D": "113/01/09",
        "E": "113/01/09",
        "F": "1111111",
        "G": "測試機構2",
        "H": ""
      },
      {
        "col_A": "測試醫師1",
        "doctor_account": "doctor111",
        "C": "03",
        "D": "113/01/09",
        "E": "113/11/21",
        "F": "111111",
        "G": "測試機構",
        "H": "衛生局(測試)"
      },
      {
        "col_A": "測試醫師2",
        "doctor_account": "doctor222",
        "C": "01",
        "D": "113/04/24",
        "E": "114/07/04",
        "F": "111111",
        "G": "測試機構",
        "H": "衛生局(測試)"
      },
      {
        "col_A": "測試醫師2",
        "doctor_account": "doctor222",
        "C": "01",
        "D": "113/01/23",
        "E": "113/04/24",
        "F": "1111111",
        "G": "測試機構2",
        "H": "衛生局(測試)"
      },
      {
        "col_A": "測試醫師2",
        "doctor_account": "doctor222",
        "C": "01",
        "D": "113/01/23",
        "E": "113/01/23",
        "F": "1111111",
        "G": "測試機構2",
        "H": "衛生局(測試)"
      },
      {
        "col_A": "測試醫師2",
        "doctor_account": "doctor222",
        "C": "01",
        "D": "113/01/23",
        "E": "113/01/23",
        "F": "20240109",
        "G": "測試院所",
        "H": "衛生局(測試)"
      },
      {
        "col_A": "測試醫師2",
        "doctor_account": "doctor222",
        "C": "01",
        "D": "113/01/08",
        "E": "113/01/23",
        "F": "1111111",
        "G": "測試機構2",
        "H": "衛生局(測試)"
      },
      {
        "col_A": "測試醫師2",
        "doctor_account": "doctor222",
        "C": "01",
        "D": "113/01/08",
        "E": "113/01/08",
        "F": "1111111",
        "G": "測試機構2",
        "H": "衛生局(測試)"
      },
      {
        "col_A": "測試醫師2",
        "doctor_account": "doctor222",
        "C": "01",
        "D": "112/07/18",
        "E": "113/01/08",
        "F": "1111111",
        "G": "測試機構2",
        "H": "衛生局(測試)"
      },
      {
        "col_A": "測試個案",
        "doctor_account": "doctor333",
        "C": "02",
        "D": "113/10/15",
        "E": "114/03/03",
        "F": "111111",
        "G": "測試機構",
        "H": "衛生局(測試)"
      },
      {
        "col_A": "測試個案",
        "doctor_account": "doctor333",
        "C": "02",
        "D": "113/09/30",
        "E": "113/10/15",
        "F": "111111",
        "G": "測試機構",
        "H": "衛生局(測試)"
      },
      {
        "col_A": "王大明",
        "doctor_account": "doctor444",
        "C": "01",
        "D": "114/07/14",
        "E": "114/08/13",
        "F": "111111",
        "G": "測試機構",
        "H": ""
      },
      {
        "col_A": "王大明",
        "doctor_account": "doctor444",
        "C": "01",
        "D": "114/07/01",
        "E": "114/07/14",
        "F": "111111",
        "G": "測試機構",
        "H": "衛生局(測試)"
      },
      {
        "col_A": "游大寓",
        "doctor_account": "lebron",
        "C": "01",
        "D": "113/09/13",
        "E": "114/03/05",
        "F": "111111",
        "G": "測試機構",
        "H": "衛生局(測試)"
      },
      {
        "col_A": "游大寓",
        "doctor_account": "lebron",
        "C": "01",
        "D": "113/09/10",
        "E": "113/09/12",
        "F": "111111",
        "G": "測試機構",
        "H": "衛生局(測試)"
      },
      {
        "col_A": "游大寓",
        "doctor_account": "lebron",
        "C": "01",
        "D": "113/09/10",
        "E": "113/09/10",
        "F": "222222",
        "G": "大安診所",
        "H": "衛生局(測試)"
      },
      {
        "col_A": "游大寓",
        "doctor_account": "lebron",
        "C": "01",
        "D": "113/09/06",
        "E": "113/09/10",
        "F": "111111",
        "G": "測試機構",
        "H": "衛生局(測試)"
      },
      {
        "col_A": "游大寓",
        "doctor_account": "lebron",
        "C": "01",
        "D": "113/09/03",
        "E": "113/09/06",
        "F": "222222",
        "G": "大安診所",
        "H": "衛生局(測試)"
      },
      {
        "col_A": "游大寓",
        "doctor_account": "lebron",
        "C": "01",
        "D": "113/09/02",
        "E": "113/09/03",
        "F": "111111",
        "G": "測試機構",
        "H": "衛生局(測試)"
      },
      {
        "col_A": "游大寓",
        "doctor_account": "lebron",
        "C": "01",
        "D": "113/08/09",
        "E": "113/09/02",
        "F": "111111",
        "G": "測試機構",
        "H": "衛生局(測試)"
      },
      {
        "col_A": "游大寓",
        "doctor_account": "lebron",
        "C": "01",
        "D": "113/07/18",
        "E": "113/07/18",
        "F": "222222",
        "G": "大安診所",
        "H": "衛生局(測試)"
      },
      {
        "col_A": "游大寓",
        "doctor_account": "lebron",
        "C": "01",
        "D": "113/07/18",
        "E": "113/08/09",
        "F": "111111",
        "G": "測試機構",
        "H": "衛生局(測試)"
      },
      {
        "col_A": "游大寓",
        "doctor_account": "lebron",
        "C": "01",
        "D": "113/04/29",
        "E": "113/07/18",
        "F": "111111",
        "G": "測試機構",
        "H": "衛生局(測試)"
      },
      {
        "col_A": "游大寓",
        "doctor_account": "lebron",
        "C": "01",
        "D": "113/04/26",
        "E": "113/04/29",
        "F": "111111",
        "G": "測試機構",
        "H": "衛生局(測試)"
      },
      {
        "col_A": "游大寓",
        "doctor_account": "lebron",
        "C": "01",
        "D": "113/02/27",
        "E": "113/04/25",
        "F": "111111",
        "G": "測試機構",
        "H": "衛生局(測試)"
      },
      {
        "col_A": "游大寓",
        "doctor_account": "lebron",
        "C": "01",
        "D": "113/01/31",
        "E": "113/02/27",
        "F": "111111",
        "G": "測試機構",
        "H": "高雄市政府衛生局"
      },
      {
        "col_A": "游大寓",
        "doctor_account": "lebron",
        "C": "01",
        "D": "113/01/31",
        "E": "113/01/31",
        "F": "222222",
        "G": "大安診所",
        "H": "衛生局(測試)"
      },
      {
        "col_A": "游大寓",
        "doctor_account": "lebron",
        "C": "01",
        "D": "113/01/31",
        "E": "113/01/31",
        "F": "111111",
        "G": "測試機構",
        "H": "衛生局(測試)"
      },
      {
        "col_A": "游大寓",
        "doctor_account": "lebron",
        "C": "01",
        "D": "113/01/31",
        "E": "113/01/31",
        "F": "222222",
        "G": "大安診所",
        "H": "衛生局(測試)"
      },
      {
        "col_A": "游大寓",
        "doctor_account": "lebron",
        "C": "01",
        "D": "113/01/31",
        "E": "113/01/31",
        "F": "111111",
        "G": "測試機構",
        "H": "衛生局(測試)"
      },
      {
        "col_A": "游大寓",
        "doctor_account": "lebron",
        "C": "01",
        "D": "112/12/21",
        "E": "113/01/31",
        "F": "111111",
        "G": "測試機構",
        "H": "衛生局(測試)"
      },
      {
        "col_A": "游大寓",
        "doctor_account": "lebron",
        "C": "01",
        "D": "112/11/22",
        "E": "112/12/21",
        "F": "1111111",
        "G": "測試機構2",
        "H": "衛生局(測試)"
      },
      {
        "col_A": "游大寓",
        "doctor_account": "lebron",
        "C": "01",
        "D": "112/11/20",
        "E": "112/11/22",
        "F": "111111",
        "G": "測試機構",
        "H": "衛生局(測試)"
      },
      {
        "col_A": "游大寓",
        "doctor_account": "lebron",
        "C": "01",
        "D": "112/11/17",
        "E": "112/11/17",
        "F": "111111",
        "G": "測試機構",
        "H": "衛生局(測試)"
      },
      {
        "col_A": "游大寓",
        "doctor_account": "lebron",
        "C": "01",
        "D": "112/11/17",
        "E": "112/11/17",
        "F": "111111",
        "G": "測試機構",
        "H": "衛生局(測試)"
      },
      {
        "col_A": "游大寓",
        "doctor_account": "lebron",
        "C": "01",
        "D": "112/05/05",
        "E": "112/11/17",
        "F": "111111",
        "G": "測試機構",
        "H": "衛生局(測試)"
      },
      {
        "col_A": "游大寓",
        "doctor_account": "lebron",
        "C": "01",
        "D": "112/04/25",
        "E": "112/05/05",
        "F": "111111",
        "G": "測試機構",
        "H": "高雄市政府衛生局"
      },
      {
        "col_A": "游大寓",
        "doctor_account": "lebron",
        "C": "01",
        "D": "112/04/13",
        "E": "112/04/25",
        "F": "111111",
        "G": "測試機構",
        "H": "衛生局(測試)"
      },
      {
        "col_A": "游大寓",
        "doctor_account": "lebron",
        "C": "01",
        "D": "112/04/10",
        "E": "112/04/13",
        "F": "111111",
        "G": "測試機構",
        "H": "衛生局(測試)"
      },
      {
        "col_A": "游大寓",
        "doctor_account": "lebron",
        "C": "01",
        "D": "112/03/28",
        "E": "112/04/10",
        "F": "111111",
        "G": "測試機構",
        "H": "衛生局(測試)"
      },
      {
        "col_A": "游大寓",
        "doctor_account": "lebron",
        "C": "01",
        "D": "112/03/27",
        "E": "112/03/27",
        "F": "111111",
        "G": "測試機構",
        "H": "高雄市政府衛生局"
      },
      {
        "col_A": "游大寓",
        "doctor_account": "lebron",
        "C": "01",
        "D": "112/03/27",
        "E": "112/03/27",
        "F": "111111",
        "G": "測試機構",
        "H": "高雄市政府衛生局"
      },
      {
        "col_A": "游大寓",
        "doctor_account": "lebron",
        "C": "01",
        "D": "111/12/13",
        "E": "112/03/27",
        "F": "111111",
        "G": "測試機構",
        "H": "高雄市政府衛生局"
      },
      {
        "col_A": "游大寓",
        "doctor_account": "lebron",
        "C": "01",
        "D": "111/12/13",
        "E": "111/12/13",
        "F": "111111",
        "G": "測試機構",
        "H": "衛生局(測試)"
      },
      {
        "col_A": "游大寓",
        "doctor_account": "lebron",
        "C": "01",
        "D": "111/10/26",
        "E": "111/12/13",
        "F": "111111",
        "G": "測試機構",
        "H": "衛生局(測試)"
      },
      {
        "col_A": "游大寓",
        "doctor_account": "lebron",
        "C": "01",
        "D": "111/10/26",
        "E": "111/10/26",
        "F": "222222",
        "G": "大安診所",
        "H": "衛生局(測試)"
      },
      {
        "col_A": "游大寓",
        "doctor_account": "lebron",
        "C": "01",
        "D": "111/10/25",
        "E": "111/10/26",
        "F": "111111",
        "G": "測試機構",
        "H": "衛生局(測試)"
      },
      {
        "col_A": "游大寓",
        "doctor_account": "lebron",
        "C": "01",
        "D": "111/10/25",
        "E": "111/10/25",
        "F": "222222",
        "G": "大安診所",
        "H": "衛生局(測試)"
      },
      {
        "col_A": "游大寓",
        "doctor_account": "lebron",
        "C": "01",
        "D": "111/10/25",
        "E": "111/10/25",
        "F": "222222",
        "G": "大安診所",
        "H": "衛生局(測試)"
      },
      {
        "col_A": "游大寓",
        "doctor_account": "lebron",
        "C": "01",
        "D": "111/09/28",
        "E": "111/10/25",
        "F": "111111",
        "G": "測試機構",
        "H": "衛生局(測試)"
      },
      {
        "col_A": "游大寓",
        "doctor_account": "lebron",
        "C": "01",
        "D": "111/09/28",
        "E": "111/09/28",
        "F": "222222",
        "G": "大安診所",
        "H": "衛生局(測試)"
      },
      {
        "col_A": "游大寓",
        "doctor_account": "lebron",
        "C": "01",
        "D": "111/01/13",
        "E": "111/09/28",
        "F": "111111",
        "G": "測試機構",
        "H": "衛生局(測試)"
      },
      {
        "col_A": "0602測試",
        "doctor_account": "Teng66666",
        "C": "01",
        "D": "110/06/02",
        "E": "111/12/13",
        "F": "111111",
        "G": "測試機構",
        "H": ""
      },
      {
        "col_A": "YU test",
        "doctor_account": "tengdoc",
        "C": "01",
        "D": "110/07/21",
        "E": "113/10/14",
        "F": "111111",
        "G": "測試機構",
        "H": ""
      },
      {
        "col_A": "說明: 綁定過轄內院所且已解綁過的醫師，則顯示轄區內綁定、解綁的歷程記錄，以及醫師下一任所屬的衛生局，若解綁後目前未綁定任何院所，則H欄為空值",
        "doctor_account": "",
        "C": "",
        "D": "",
        "E": "",
        "F": "",
        "G": "",
        "H": ""
      }
    ];
  }

  return res;
}

async function processExcel(import_data: any) {
  let buffer;
  let filename = '';
  const account = import_data.account;

  const type = import_data.type;

  const a3_str = '製表人：' + account + '製表日期：' + getTodayString();

  if (type === 'R01') {
    const a2_str = createConditionTitle(type, import_data);

    const data = import_data.obj[0];
    const data2 = import_data.obj[1];
    const workbook = new ExcelJS.Workbook();

    // 1) 取得範本路徑
    const templatePath = path.resolve(process.cwd(), './xlsx_template/收案總數統計.xlsx');

    // 2) 以 readFile 讀入既有 xlsx 範本
    await workbook.xlsx.readFile(templatePath);

    // 3) 選擇要操作的工作表
    // 第一頁的內容寫入
    const sheet = workbook.getWorksheet('各縣市醫師於計畫期程內個案統計總表');
    const startRow = 9;
    const n = data.length;

    sheet.getCell('A2').value = a2_str;
    sheet.getCell('A3').value = a3_str;

    if (n > 0) {
      sheet.spliceRows(startRow, 0, ...Array(n).fill([]));
      for (let i = 0; i < n; i++) {
        const r = startRow + i;
        writeRowSequential(sheet, r, data[i]);
      }
    }

    // 第二頁的內容寫入
    const sheet2 = workbook.getWorksheet('個案收案時年齡分佈統計表');
    const startRow2 = 7;
    const n2 = data2.length;

    sheet2.getCell('A2').value = a2_str;
    sheet2.getCell('A3').value = a3_str;

    if (n2 > 0) {
      sheet2.spliceRows(startRow2, 0, ...Array(n2).fill([]));
      for (let i = 0; i < n2; i++) {
        const r = startRow2 + i;
        writeRowSequential(sheet2, r, data2[i]);
      }
    }

    // 5) 輸出 Buffer 與檔名
    const uint8 = await workbook.xlsx.writeBuffer();
    buffer = Buffer.from(uint8);
    filename = `收案總數統計${getTodayString()}.xlsx`;

  } else if (type === 'R02') {
    const a2_str = createConditionTitle(type, import_data);

    const data = import_data.obj;
    const workbook = new ExcelJS.Workbook();

    // 1) 取得範本路徑
    const templatePath = path.resolve(process.cwd(), './xlsx_template/個案結案理由統計.xlsx');

    // 2) 以 readFile 讀入既有 xlsx 範本
    await workbook.xlsx.readFile(templatePath);

    // 3) 選擇要操作的工作表
    // 內容寫入
    const sheet = workbook.getWorksheet('幼兒個案結案理由統計');
    const startRow = 6;
    const n = data.length;

    sheet.getCell('A2').value = a2_str;
    sheet.getCell('A3').value = a3_str;

    if (n > 0) {
      sheet.spliceRows(startRow, 0, ...Array(n).fill([]));
      for (let i = 0; i < n; i++) {
        const r = startRow + i;
        writeRowSequential(sheet, r, data[i]);
      }
    }

    // 5) 輸出 Buffer 與檔名
    const uint8 = await workbook.xlsx.writeBuffer();
    buffer = Buffer.from(uint8);
    filename = `個案結案理由統計${getTodayString()}.xlsx`;
  } else if (type === 'R03') {
    const a2_str = createConditionTitle(type, import_data);

    const data = import_data.obj;
    const workbook = new ExcelJS.Workbook();

    // 1) 取得範本路徑
    const templatePath = path.resolve(process.cwd(), './xlsx_template/各區院所醫師及收案數統計.xlsx');

    // 2) 以 readFile 讀入既有 xlsx 範本
    await workbook.xlsx.readFile(templatePath);

    // 3) 選擇要操作的工作表
    // 內容寫入
    const sheet = workbook.getWorksheet('各區院所醫師及收案數');
    const startRow = 6;
    const n = data.length;

    sheet.getCell('A2').value = a2_str;
    sheet.getCell('A3').value = a3_str;

    if (n > 0) {
      sheet.spliceRows(startRow, 0, ...Array(n).fill([]));
      for (let i = 0; i < n; i++) {
        const r = startRow + i;
        writeRowSequential(sheet, r, data[i]);
      }
    }

    // 5) 輸出 Buffer 與檔名
    const uint8 = await workbook.xlsx.writeBuffer();
    buffer = Buffer.from(uint8);
    filename = `各區院所醫師及收案數統計${getTodayString()}.xlsx`;
  } else if (type === 'R04') {
    const a2_str = createConditionTitle(type, import_data);

    const data = import_data.obj;
    const workbook = new ExcelJS.Workbook();

    // 1) 取得範本路徑
    const templatePath = path.resolve(process.cwd(), './xlsx_template/個案管理細項統計.xlsx');

    // 2) 以 readFile 讀入既有 xlsx 範本
    await workbook.xlsx.readFile(templatePath);

    // 3) 選擇要操作的工作表
    // 內容寫入
    const sheet = workbook.getWorksheet('幼兒個案管理細項統計');
    const startRow = 7;
    const n = data.length;

    sheet.getCell('A2').value = a2_str;
    sheet.getCell('A3').value = a3_str;

    if (n > 0) {
      sheet.spliceRows(startRow, 0, ...Array(n).fill([]));
      for (let i = 0; i < n; i++) {
        const r = startRow + i;
        writeRowSequential(sheet, r, data[i]);
      }
    }

    // 5) 輸出 Buffer 與檔名
    const uint8 = await workbook.xlsx.writeBuffer();
    buffer = Buffer.from(uint8);
    filename = `個案管理細項統計${getTodayString()}.xlsx`;
  } else if (type === 'R05') {
    const a2_str = createConditionTitle(type, import_data);

    const data = import_data.obj[0];
    const data1 = import_data.obj[1];
    const data2 = import_data.obj[2];
    const workbook = new ExcelJS.Workbook();

    // 1) 取得範本路徑
    const templatePath = path.resolve(process.cwd(), './xlsx_template/通報轉介及居家訪視個案名單.xlsx');

    // 2) 以 readFile 讀入既有 xlsx 範本
    await workbook.xlsx.readFile(templatePath);

    // 3) 選擇要操作的工作表
    // 第一頁
    const sheet = workbook.getWorksheet('通報疑似發展遲緩個案名單');
    const startRow = 7;
    const n = data.length;

    sheet.getCell('A2').value = a2_str;
    sheet.getCell('A3').value = a3_str;

    if (n > 0) {
      sheet.spliceRows(startRow, 0, ...Array(n).fill([]));
      for (let i = 0; i < n; i++) {
        const r = startRow + i;
        writeRowSequential(sheet, r, data[i]);
      }
    }
    // 第二頁
    const sheet1 = workbook.getWorksheet('兒少保護通報轉介個案名單');
    const startRow1 = 7;
    const n1 = data1.length;

    sheet1.getCell('A2').value = a2_str;
    sheet1.getCell('A3').value = a3_str;

    if (n1 > 0) {
      sheet1.spliceRows(startRow1, 0, ...Array(n1).fill([]));
      for (let i = 0; i < n1; i++) {
        const r = startRow1 + i;
        writeRowSequential(sheet1, r, data1[i]);
      }
    }

    // 第三頁
    const sheet2 = workbook.getWorksheet('居家訪視個案名單');
    const startRow2 = 7;
    const n2 = data2.length;

    sheet2.getCell('A2').value = a2_str;
    sheet2.getCell('A3').value = a3_str;

    if (n2 > 0) {
      sheet2.spliceRows(startRow2, 0, ...Array(n2).fill([]));
      for (let i = 0; i < n2; i++) {
        const r = startRow2 + i;
        writeRowSequential(sheet2, r, data2[i]);
      }
    }

    // 5) 輸出 Buffer 與檔名
    const uint8 = await workbook.xlsx.writeBuffer();
    buffer = Buffer.from(uint8);
    filename = `通報轉介及居家訪視個案名單${getTodayString()}.xlsx`;

  } else if (type === 'R06') {
    const a2_str = createConditionTitle(type, import_data);

    const data = import_data.obj;
    const workbook = new ExcelJS.Workbook();

    // 1) 取得範本路徑
    const templatePath = path.resolve(process.cwd(), './xlsx_template/團體衛教資料表統計.xlsx');

    // 2) 以 readFile 讀入既有 xlsx 範本
    await workbook.xlsx.readFile(templatePath);

    // 3) 選擇要操作的工作表
    // 內容寫入
    const sheet = workbook.getWorksheet('團體衛教');
    const startRow = 6;
    const n = data.length;

    sheet.getCell('A2').value = a2_str;
    sheet.getCell('A3').value = a3_str;

    if (n > 0) {
      sheet.spliceRows(startRow, 0, ...Array(n).fill([]));
      for (let i = 0; i < n; i++) {
        const r = startRow + i;
        writeRowSequential(sheet, r, data[i]);
      }
    }

    // 5) 輸出 Buffer 與檔名
    const uint8 = await workbook.xlsx.writeBuffer();
    buffer = Buffer.from(uint8);
    filename = `團體衛教資料表統計${getTodayString()}.xlsx`;
  } else if (type === 'R07') {
    const a2_str = createConditionTitle(type, import_data);

    const data = import_data.obj;
    const workbook = new ExcelJS.Workbook();

    // 1) 取得範本路徑
    const templatePath = path.resolve(process.cwd(), './xlsx_template/指定收案媒合狀況統計.xlsx');

    // 2) 以 readFile 讀入既有 xlsx 範本
    await workbook.xlsx.readFile(templatePath);

    // 3) 選擇要操作的工作表
    // 內容寫入
    const sheet = workbook.getWorksheet('指定收案媒合狀況統計');
    const startRow = 6;
    const n = data.length;

    sheet.getCell('A2').value = a2_str;
    sheet.getCell('A3').value = a3_str;

    if (n > 0) {
      sheet.spliceRows(startRow, 0, ...Array(n).fill([]));
      for (let i = 0; i < n; i++) {
        const r = startRow + i;
        writeRowSequential(sheet, r, data[i]);
      }
    }

    // 5) 輸出 Buffer 與檔名
    const uint8 = await workbook.xlsx.writeBuffer();
    buffer = Buffer.from(uint8);
    filename = `指定收案媒合狀況統計${getTodayString()}.xlsx`;
  } else if (type === 'R08') {
    const a2_str = createConditionTitle(type, import_data);

    const data = import_data.obj;
    const workbook = new ExcelJS.Workbook();

    // 1) 取得範本路徑
    const templatePath = path.resolve(process.cwd(), './xlsx_template/個案行政審查狀態統計表.xlsx');

    // 2) 以 readFile 讀入既有 xlsx 範本
    await workbook.xlsx.readFile(templatePath);

    // 3) 選擇要操作的工作表
    // 內容寫入
    const sheet = workbook.getWorksheet('個案行政審查狀態統計表');
    const startRow = 7;
    const n = data.length;

    sheet.getCell('A2').value = a2_str;
    sheet.getCell('A3').value = a3_str;

    if (n > 0) {
      sheet.spliceRows(startRow, 0, ...Array(n).fill([]));
      for (let i = 0; i < n; i++) {
        const r = startRow + i;
        writeRowSequential(sheet, r, data[i]);
      }
    }

    // 5) 輸出 Buffer 與檔名
    const uint8 = await workbook.xlsx.writeBuffer();
    buffer = Buffer.from(uint8);
    filename = `個案行政審查狀態統計表${getTodayString()}.xlsx`;
  } else if (type === 'R09') {
    const a2_str = createConditionTitle(type, import_data);

    const data = import_data.obj;
    const workbook = new ExcelJS.Workbook();

    // 1) 取得範本路徑
    const templatePath = path.resolve(process.cwd(), './xlsx_template/醫師轄內綁定歷程.xlsx');

    // 2) 以 readFile 讀入既有 xlsx 範本
    await workbook.xlsx.readFile(templatePath);

    // 3) 選擇要操作的工作表
    // 內容寫入
    const sheet = workbook.getWorksheet('醫師轄內綁定歷程');
    const startRow = 6;
    const n = data.length;

    sheet.getCell('A2').value = a2_str;
    sheet.getCell('A3').value = a3_str;

    if (n > 0) {
      sheet.spliceRows(startRow, 0, ...Array(n).fill([]));
      for (let i = 0; i < n; i++) {
        const r = startRow + i;
        writeRowSequential(sheet, r, data[i]);
      }
    }

    // 5) 輸出 Buffer 與檔名
    const uint8 = await workbook.xlsx.writeBuffer();
    buffer = Buffer.from(uint8);
    filename = `醫師轄內綁定歷程${getTodayString()}.xlsx`;
  }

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

  if (['R01', 'R02', 'R04', 'R05', 'R06'].includes(type)) {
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

  } else if (['R03'].includes(type)) {
    let sdate = careStart;
    let edate = careEnd;
    if (schedule === 'customPeriod') {
      sdate = other_sdate;
      edate = other_edate;
    }
    condition.sdate = sdate;
    condition.edate = edate;

  } else if (['R07'].includes(type)) {
    let sdate = careStart;
    if (schedule === 'customPeriod') {
      sdate = other_sdate;
    }
    condition.sdate = sdate;

  } else if (['R08'].includes(type)) {
    const sdate = other_sdate;
    const edate = other_edate;
    condition.sdate = sdate;
    condition.edate = edate;

  } else if (['R09'].includes(type)) {
    if (OrganName)
      condition.OrganName = OrganName;
    if (doc_name)
      condition.doc_name = doc_name;
  }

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