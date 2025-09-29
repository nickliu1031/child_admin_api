import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BirthNotification } from './BirthNotification.entity';

@Injectable()
export class BirthNotificationService {
  constructor(
    @InjectRepository(BirthNotification)
    private BirthNotificationRepository: Repository<BirthNotification>,
  ) {
  }

  async data_get_BirthNotification(data: any): Promise<any> {
    const query1 = this.BirthNotificationRepository.createQueryBuilder('bn')
      .leftJoin(
        'LBWInfant',
        'lbw',
        `bn.NBMID = lbw.Caregiver_ID_1
        AND bn.NBBIRTHDAY = lbw.NBBirth
        AND (
        (bn.NBTI_SU = '1' AND lbw.P3_Pp8 IN ('1', '2', '4')) OR
        (bn.NBTI_SU = '2' AND lbw.P3_Pp8 IN ('3', '5')) OR
        (bn.NBTI_SU = '3' AND lbw.P3_Pp8 IN ('6'))
      )`
      )
      .leftJoin(
        'FormsHead',
        'fh',
        'bn.NBMID = fh.MotherScCode AND bn.NBBIRTHDAY = fh.BirthDay AND bn.NBTI_SU = fh.Fetus + 1'
      )
      .leftJoin(
        'CityArea',
        'city',
        'bn.NBBIRTHADDRNAME = city.AreaName'
      )
      // .leftJoin(
      //   'ApplyJoinContact',
      //   'ajc',
      //   'bn.NBMID = ajc.MomIdno AND bn.NBBIRTHDAY = ajc.KidsBD AND bn.NBTI_SU = ajc.parity_num + 1'
      // )
      // .leftJoin(
      //   'PRIORITY_LIST',
      //   'pl',
      //   'ajc.Sno = pl.APPLY_JOIN_CONTACT_ID'
      // )
      // .leftJoin(
      //   'CASE_ACCEPT_LIST',
      //   'cal',
      //   'pl.PRIORITY_LIST_ID = cal.PRIORITY_LIST_ID'
      // )
      // .leftJoin(
      //   'CODE_DTL',
      //   'cd',
      //   'cd.code_id = :code_id and cd.code_no = cal.STATUS', {
      //   code_id: 'CASE_ACCEPT_LIST_STATUS'
      // }
      // )
      .select([
        'bn',
        'lbw',
        'fh',
        // 'ajc',
        // 'pl',
        // 'cal',
        // 'cd'
      ])
      .orderBy('fh.CreateDate', 'ASC');
    // .addOrderBy('pl.SEQ', 'ASC');

    // 將原本 query 的 where 條件搬到 query1
    if (data.BirthDay1 && data.BirthDay2) {
      query1.andWhere('bn.NBBIRTHDAY BETWEEN :start AND :end', {
        start: data.BirthDay1,
        end: data.BirthDay2,
      });
    } else if (data.BirthDay1) {
      query1.andWhere('bn.NBBIRTHDAY >= :start', { start: data.BirthDay1 });
    } else if (data.BirthDay2) {
      query1.andWhere('bn.NBBIRTHDAY <= :end', { end: data.BirthDay2 });
    }

    // if (data.NBBIRTHADDRNAME) {
    //   query1.andWhere('bn.NBBIRTHADDRNAME = :NBBIRTHADDRNAME', { NBBIRTHADDRNAME: data.NBBIRTHADDRNAME });
    // }

    if (data.NBBIRTHADDRNAME) {
      query1.andWhere('city.AreaCode = :NBBIRTHADDRNAME', { NBBIRTHADDRNAME: data.NBBIRTHADDRNAME });
    }

    if (data.HOSTNAME) {
      query1.andWhere(
        '(bn.HOSTNAME LIKE :HOSTNAME OR bn.NBHOSTID LIKE :HOSTNAME)',
        {
          HOSTNAME: data.HOSTNAME ? `%${data.HOSTNAME}%` : ''
        }
      );
    }

    // 根據 data.lbw 的值調整查詢條件
    if (data.lbw === '0') {
      query1.andWhere('lbw.CaseSno IS NULL');
    } else if (data.lbw === '1') {
      query1.andWhere('lbw.CaseSno IS NOT NULL');
    }


    const raw = await query1.getRawMany();
    // const noApply = raw.filter(item => (!item.ajc_Sno)); // 找出沒有申請單
    // const haveApply = raw.filter(item => (item.ajc_Sno)); // 找出有申請單
    const noApply = raw.filter(item => (!item.fh_ID)); // 找出沒有個案的資料
    const haveApply = raw.filter(item => item.fh_ID); // 找出有個案已收案的資料

    // // 依 ajc_Sno 分組，取最後一筆 status_other 不為 null 的資料，否則往前找直到第一筆
    // const grouped = haveApply.reduce((acc, item) => {
    //   const sno = item.ajc_Sno;
    //   if (!acc[sno]) acc[sno] = [];
    //   acc[sno].push(item);
    //   return acc;
    // }, {} as Record<string, any[]>);

    let result: any[] = [];
    // (Object.values(grouped) as any[][]).forEach(group => {
    //   for (let i = group.length - 1; i >= 0; i--) {
    //     if (group[i].cal_STATUS_OTHER != null) {
    //       result.push(group[i]);
    //       break;
    //     }
    //     if (i === 0) {
    //       result.push(group[0]);
    //     }
    //   }
    // });

    // result = [...result, ...noApply];
    result = [...haveApply, ...noApply];

    return result;
  }

  async get_BirthNotification_Assign(data: any): Promise<any> {
    const query1 = this.BirthNotificationRepository.createQueryBuilder('bn')
      .leftJoin(
        'LBWInfant',
        'lbw',
        `bn.NBMID = lbw.Caregiver_ID_1
        AND bn.NBBIRTHDAY = lbw.NBBirth
        AND (
        (bn.NBTI_SU = '1' AND lbw.P3_Pp8 IN ('1', '2', '4')) OR
        (bn.NBTI_SU = '2' AND lbw.P3_Pp8 IN ('3', '5')) OR
        (bn.NBTI_SU = '3' AND lbw.P3_Pp8 IN ('6'))
      )`
      )
      .leftJoin(
        'FormsHead',
        'fh',
        'bn.NBMID = fh.MotherScCode AND bn.NBBIRTHDAY = fh.BirthDay AND bn.NBTI_SU = fh.Fetus + 1'
      )
      .leftJoin(
        'HospitalOrgan',
        'ho',
        'ho.OrganCode = lbw.NowHospID'
      )
      .leftJoin(
        'HospitalOrgan',
        'ogn',
        'ogn.OrganSno = fh.MID'
      )
      .leftJoin(
        'ACCOUNT',
        'acc',
        'acc.ACCOUNT_ID = fh.OwnerID'
      )
      .leftJoin(
        'CityArea',
        'city',
        'city.AreaName = bn.NBBIRTHADDRNAME'
      )
      .select([
        'bn',
        'lbw',
        'fh',
        'ho.OrganName AS ho_lbwNowHospName',
        'ogn.OrganName AS ogn_AssignOrgan',
        'acc.C_NAME AS acc_AssignDoctor'
      ])
      .orderBy('fh.CreateDate', 'ASC')
      .andWhere('lbw.CaseSno IS NOT NULL');

    // // 將原本 query 的 where 條件搬到 query1
    // if (data.BirthDay1 && data.BirthDay2) {
    //   query1.andWhere('bn.NBBIRTHDAY BETWEEN :start AND :end', {
    //     start: data.BirthDay1,
    //     end: data.BirthDay2,
    //   });
    // } else if (data.BirthDay1) {
    //   query1.andWhere('bn.NBBIRTHDAY >= :start', { start: data.BirthDay1 });
    // } else if (data.BirthDay2) {
    //   query1.andWhere('bn.NBBIRTHDAY <= :end', { end: data.BirthDay2 });
    // }

    // 出生縣市(AreaCode)
    if (data.city) {
      query1.andWhere('city.AreaCode = :city', { city: data.city });
    }

    // 出生縣市(Name)
    if (data.NBBIRTHADDRNAME) {
      query1.andWhere('bn.NBBIRTHADDRNAME = :NBBIRTHADDRNAME', { NBBIRTHADDRNAME: data.NBBIRTHADDRNAME });
    }

    if (data.HOSTNAME) {
      query1.andWhere(
        '(bn.HOSTNAME LIKE :HOSTNAME OR bn.NBHOSTID LIKE :HOSTNAME)',
        {
          HOSTNAME: data.HOSTNAME ? `%${data.HOSTNAME}%` : ''
        }
      );
    }

    // // 根據 data.lbw 的值調整查詢條件
    // if (data.lbw === '0') {
    //   query1.andWhere('lbw.CaseSno IS NULL');
    // } else if (data.lbw === '1') {
    //   query1.andWhere('lbw.CaseSno IS NOT NULL');
    // }


    const raw = await query1.getRawMany();
    const noApply = raw.filter(item => (!item.fh_ID)); // 找出沒有個案的資料
    const haveApply = raw.filter(item => item.fh_ID); // 找出有個案已收案的資料


    let result: any[] = [];

    result = [...haveApply, ...noApply];

    return result;
  }

  // async data_get_BirthNotification(data: any): Promise<any> {
  //   const query1 = this.BirthNotificationRepository.createQueryBuilder('bn')
  //     .leftJoin(
  //       'LBWInfant',
  //       'lbw',
  //       `bn.NBMID = lbw.Caregiver_ID_1
  //       AND bn.NBBIRTHDAY = lbw.NBBirth
  //       AND (
  //       (bn.NBTI_SU = '1' AND lbw.P3_Pp8 IN ('1', '2', '4')) OR
  //       (bn.NBTI_SU = '2' AND lbw.P3_Pp8 IN ('3', '5')) OR
  //       (bn.NBTI_SU = '3' AND lbw.P3_Pp8 IN ('6'))
  //     )`
  //     )
  //     .leftJoin(
  //       'ApplyJoinContact',
  //       'ajc',
  //       'bn.NBMID = ajc.MomIdno AND bn.NBBIRTHDAY = ajc.KidsBD AND bn.NBTI_SU = ajc.parity_num + 1'
  //     )
  //     .leftJoin(
  //       'PRIORITY_LIST',
  //       'pl',
  //       'ajc.Sno = pl.APPLY_JOIN_CONTACT_ID'
  //     )
  //     .leftJoin(
  //       'CASE_ACCEPT_LIST',
  //       'cal',
  //       'pl.PRIORITY_LIST_ID = cal.PRIORITY_LIST_ID'
  //     )
  //     .leftJoin(
  //       'CODE_DTL',
  //       'cd',
  //       'cd.code_id = :code_id and cd.code_no = cal.STATUS', {
  //       code_id: 'CASE_ACCEPT_LIST_STATUS'
  //     }
  //     )
  //     .select([
  //       'bn',
  //       'lbw',
  //       'ajc',
  //       'pl',
  //       'cal',
  //       'cd'
  //     ])
  //     .orderBy('ajc.sno', 'ASC')
  //     .addOrderBy('pl.SEQ', 'ASC');

  //   // 將原本 query 的 where 條件搬到 query1
  //   if (data.BirthDay1 && data.BirthDay2) {
  //     query1.andWhere('bn.NBBIRTHDAY BETWEEN :start AND :end', {
  //       start: data.BirthDay1,
  //       end: data.BirthDay2,
  //     });
  //   } else if (data.BirthDay1) {
  //     query1.andWhere('bn.NBBIRTHDAY >= :start', { start: data.BirthDay1 });
  //   } else if (data.BirthDay2) {
  //     query1.andWhere('bn.NBBIRTHDAY <= :end', { end: data.BirthDay2 });
  //   }

  //   if (data.NBBIRTHADDRNAME) {
  //     query1.andWhere('bn.NBBIRTHADDRNAME = :NBBIRTHADDRNAME', { NBBIRTHADDRNAME: data.NBBIRTHADDRNAME });
  //   }

  //   if (data.HOSTNAME) {
  //     query1.andWhere(
  //       '(bn.HOSTNAME LIKE :HOSTNAME OR bn.NBHOSTID LIKE :HOSTNAME)',
  //       {
  //         HOSTNAME: data.HOSTNAME ? `%${data.HOSTNAME}%` : ''
  //       }
  //     );
  //   }

  //   // 根據 data.lbw 的值調整查詢條件
  //   if (data.lbw === '0') {
  //     query1.andWhere('lbw.CaseSno IS NULL');
  //   } else if (data.lbw === '1') {
  //     query1.andWhere('lbw.CaseSno IS NOT NULL');
  //   }


  //   const raw = await query1.getRawMany();
  //   const noApply = raw.filter(item => (!item.ajc_Sno)); // 找出沒有申請單
  //   const haveApply = raw.filter(item => (item.ajc_Sno)); // 找出有申請單

  //   // 依 ajc_Sno 分組，取最後一筆 status_other 不為 null 的資料，否則往前找直到第一筆
  //   const grouped = haveApply.reduce((acc, item) => {
  //     const sno = item.ajc_Sno;
  //     if (!acc[sno]) acc[sno] = [];
  //     acc[sno].push(item);
  //     return acc;
  //   }, {} as Record<string, any[]>);

  //   let result: any[] = [];
  //   (Object.values(grouped) as any[][]).forEach(group => {
  //     for (let i = group.length - 1; i >= 0; i--) {
  //       if (group[i].cal_STATUS_OTHER != null) {
  //         result.push(group[i]);
  //         break;
  //       }
  //       if (i === 0) {
  //         result.push(group[0]);
  //       }
  //     }
  //   });

  //   result = [...result, ...noApply];

  //   return result;
  // }
}