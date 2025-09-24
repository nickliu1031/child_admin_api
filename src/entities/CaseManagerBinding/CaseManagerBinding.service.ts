import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CaseManagerBinding } from './CaseManagerBinding.entity';
import { HospitalCaseManager } from './HospitalCaseManager.entity';
import { Account } from '../account/account.entity';

@Injectable()
export class CaseManagerBindingService {
    constructor(
        @InjectRepository(CaseManagerBinding)
        private caseManagerBindingRepository: Repository<CaseManagerBinding>,
        @InjectRepository(HospitalCaseManager)
        private hospitalCaseManagerRepository: Repository<HospitalCaseManager>,
        @InjectRepository(Account)
        private accountRepository: Repository<Account>
    ) { }

    async findAll(): Promise<CaseManagerBinding[]> {
        return this.caseManagerBindingRepository.find();
    }

    async findOne(BindingId: number): Promise<CaseManagerBinding> {
        return this.caseManagerBindingRepository.findOneBy({ BindingId: BindingId });
    }

    async findByCase(BindingId: number): Promise<CaseManagerBinding> {
        return this.caseManagerBindingRepository.findOneBy({ BindingId: BindingId });
    }

    async findCaseManager(Account: string): Promise<HospitalCaseManager> {
        return this.hospitalCaseManagerRepository.findOneBy({ Account: Account });
    }

    async findByCaseManagerId(caseManagerId: string, isActive: string): Promise<CaseManagerBinding[]> {
        return await this.caseManagerBindingRepository.find({
            where: {
                CaseManagerId: caseManagerId,
                IsActive: isActive
            },
        });
    }

    // 個管員綁定狀態查詢(醫療院所)
    async bindingMgmtSearchForHospital(searchParams: any) {
        const query = this.accountRepository
            .createQueryBuilder('account')
            .leftJoin(
                'HospitalOrgan',
                'organ',
                'organ.OrganSno = account.unit_id'
            )
            .leftJoin(
                'HospitalCaseManager',
                'casemanager',
                'casemanager.Account = account.username'
            )
            .leftJoin(
                'CaseManagerBinding',
                'binding',
                'binding.CaseManagerId = casemanager.CaseManagerId'
            )
            .leftJoin(
                'HospitalDoctor',
                'doctor',
                'doctor.HospitalDoctorId = binding.doctorid'
            )
            .leftJoin(
                (subQuery) => {
                    return subQuery
                        .from('ACCOUNT_LOGINLOG', 'log')
                        .select([
                            'log.account_id',
                            'log.logintime',
                            `ROW_NUMBER() OVER (PARTITION BY log.account_id ORDER BY log.logintime DESC) AS row_num`
                        ]);
                },
                'log',
                'log.account_id = account.account_id AND log.row_num = 1' // 過濾只取最新的一筆記錄
            )
            .select([
                'account.account_id AS account_id', //帳號主KEY
                'account.username AS username', //帳號
                'account.role_type AS role_type', //使用者角色
                'account.c_name AS c_name', //姓名
                'account.unit_id AS unit_id', //所屬單位(同OrganSno)
                'account.email AS email', //電子信箱
                'organ.organname AS organname', //單位名稱
                'log.logintime AS logintime', //最後登入時間
                "CASE WHEN binding.IsActive = 1 THEN '1' ELSE '0' END AS status", //個管員綁定狀態
                'binding.BindingId AS BindingId', //綁定ID
                'doctor.account AS doctoraccount', //綁定醫師帳號
                'doctor.doctorName AS doctorname' //綁定醫師姓名
            ])

        //姓名
        if (searchParams.c_name) {
            query.andWhere('account.c_name = :c_name', {
                c_name: searchParams.c_name,
            });
        }

        //使用者角色
        if (searchParams.role_type && searchParams.role_type.length > 0) {
            query.andWhere('account.role_type IN (:...role_type)', {
                role_type: searchParams.role_type,
            });
        }

        //綁定狀態
        if (searchParams.status && searchParams.status.length > 0) {
            query.andWhere('binding.IsActive IN (:...status)', {
                status: searchParams.status,
            });
        }

        //所屬單位(同OrganSno)
        if (searchParams.unit_id && searchParams.unit_id.length > 0) {
            query.andWhere('account.unit_id IN (:...unit_id)', {
                unit_id: searchParams.unit_id,
            });
        }

        //帳號
        if (searchParams.username) {
            query.andWhere('account.username = :username', {
                username: searchParams.username,
            });
        }

        // 所屬醫師
        if (searchParams.doctorname) {
            query.andWhere('doctor.doctorname = :doctorname', {
                doctorname: searchParams.doctorname
            });
        }

        // 排序
        query.orderBy('status', 'DESC');

        const result = await query.getRawMany();
        return result;
    }

    // 個管員綁定狀態查詢(醫師)
    async bindingMgmtSearchForDoctor(searchParams: any) {
        const query = this.caseManagerBindingRepository
            .createQueryBuilder('binding')
            .leftJoin(
                'HospitalDoctor',
                'doctor',
                'doctor.HospitalDoctorId = binding.DoctorId'
            )
            .leftJoin(
                'ACCOUNT',
                'account',
                'account.USERNAME = doctor.account'
            )
            .leftJoin(
                'HospitalCaseManager',
                'casemanager',
                'casemanager.CaseManagerId = binding.CaseManagerId'
            )
            .leftJoin(
                'ACCOUNT',
                'caseaccount',
                'caseaccount.USERNAME = casemanager.Account'
            )
            .leftJoin(
                'HospitalOrgan',
                'organ',
                'organ.OrganCode = casemanager.OrganCode'
            )
            .leftJoin(
                'HospitalOrgan',
                'docorgan',
                'docorgan.OrganSno = account.unit_id'
            )
            .select([
                'binding.BindingId AS BindingId',
                'casemanager.Account AS username',
                'casemanager.Name AS c_name',
                'organ.OrganName AS organname',
                'doctor.doctorname AS doctorname',
                'doctor.account AS doctoraccount',
                // 'binding.IsActive AS status',
                "CASE WHEN binding.IsActive = 1 THEN '1' ELSE '0' END AS status",
                'binding.BindingDT AS BindingDT',
                'binding.UnbindingDT AS UnbindingDT',
                'binding.DoctorId AS DoctorId',
                'binding.CaseManagerId AS CaseManagerId',
                'caseaccount.ACCOUNT_ID AS account_id',
                'account.ACCOUNT_ID AS doctorid',
                'docorgan.OrganCode AS docOrganCode',
                'docorgan.OrganSno AS docOrganSno',
                'docorgan.OrganName AS docOrganName',
                'docorgan.OrganCityCode AS docOrganCityCode',
                'docorgan.OrganAreaCode AS docOrganOrganAreaCode',
                'account.ROLE_TYPE AS docROLE_TYPE',
            ])

        // 綁定醫師帳號
        if (searchParams.doctoraccount) {
            query.andWhere('account.username = :doctoraccount', {
                doctoraccount: searchParams.doctoraccount
            });
        }

        // 醫師綁定ID
        if (searchParams.DoctorId) {
            query.andWhere('binding.DoctorId = :DoctorId', {
                DoctorId: searchParams.DoctorId
            });
        }

        // 所屬醫師
        if (searchParams.doctorname) {
            query.andWhere('doctor.doctorname = :doctorname', {
                doctorname: searchParams.doctorname
            });
        }

        // 個管員帳號
        if (searchParams.username) {
            query.andWhere('casemanager.Account = :username', {
                username: searchParams.username,
            });
        }

        // 個管員綁定ID
        if (searchParams.CaseManagerId) {
            query.andWhere('binding.CaseManagerId = :CaseManagerId', {
                CaseManagerId: searchParams.CaseManagerId
            });
        }

        // 個管員姓名
        if (searchParams.c_name) {
            query.andWhere('casemanager.Name = :c_name', {
                c_name: searchParams.c_name,
            });
        }

        // 綁定狀態
        if (searchParams.status && searchParams.status.length > 0) {
            query.andWhere('binding.IsActive IN (:...status)', {
                status: searchParams.status,
            });
        }

        // 個管員所屬單位
        if (searchParams.organname) {
            query.andWhere('organ.OrganName = :organname', {
                organname: searchParams.organname,
            });
        }

        query.orderBy('binding.BindingDT', 'DESC');

        return await query.getRawMany();
    }

    // 個管員綁定狀態查詢(個管員)
    async bindingMgmtSearchForCaseManager(searchParams: any) {
        const query = this.caseManagerBindingRepository
            .createQueryBuilder('binding')
            .leftJoin(
                'HospitalCaseManager',
                'casemanager',
                'casemanager.CaseManagerId = binding.CaseManagerId'
            )
            .leftJoin(
                'HospitalDoctor',
                'doctor',
                'doctor.HospitalDoctorId = binding.DoctorId'
            )


            // .leftJoin(
            //     'ACCOUNT',
            //     'account',
            //     'account.USERNAME = doctor.account'
            // )
            // .leftJoin(
            //     'HospitalCaseManager',
            //     'casemanager',
            //     'casemanager.CaseManagerId = binding.CaseManagerId'
            // )
            // .leftJoin(
            //     'ACCOUNT',
            //     'caseaccount',
            //     'caseaccount.USERNAME = casemanager.Account'
            // )
            // .leftJoin(
            //     'HospitalOrgan',
            //     'organ',
            //     'organ.OrganCode = casemanager.OrganCode'
            // )
            .select([
                // 'binding.BindingId AS BindingId',
                // 'casemanager.Account AS username',
                // 'casemanager.Name AS c_name',
                // 'organ.OrganName AS organname',
                'doctor.doctorname AS doctorname',
                // "CASE WHEN binding.IsActive = 1 THEN '1' ELSE '0' END AS status",
                // 'binding.BindingDT AS BindingDT',
                // 'binding.UnbindingDT AS UnbindingDT',
                // 'binding.DoctorId AS DoctorId',
                // 'binding.CaseManagerId AS CaseManagerId',
                // 'caseaccount.ACCOUNT_ID AS account_id',
                'doctor.organCode AS doctorOrganCode',
                'doctor.account AS doctorAccount',
            ])

        // 綁定狀態
        query.andWhere('binding.IsActive = :isActive', {
            isActive: true,
        });

        // 個管員帳號
        query.andWhere('casemanager.Account = :username', {
            username: searchParams.username,
        });

        // 綁定醫師帳號
        // if (searchParams.doctoraccount) {
        //     query.andWhere('account.username = :doctoraccount', {
        //         doctoraccount: searchParams.doctoraccount
        //     });
        // }

        // 個管員帳號
        // if (searchParams.username) {
        //     query.andWhere('casemanager.Account = :username', {
        //         username: searchParams.username,
        //     });
        // }

        // 姓名
        // if (searchParams.c_name) {
        //     query.andWhere('casemanager.Name = :c_name', {
        //         c_name: searchParams.c_name,
        //     });
        // }

        // 綁定狀態
        // if (searchParams.status && searchParams.status.length > 0) {
        //     query.andWhere('binding.IsActive IN (:...status)', {
        //         status: searchParams.status,
        //     });
        // }

        query.orderBy('binding.BindingDT', 'DESC');

        return await query.getRawMany();
    }


    // 變更個管員綁定狀態
    async changeBindingStatus(
        data: {
            BindingId: number;
            status: string;
            UnbindingDT: Date;
        }
    ): Promise<string> {

        // 確保傳入資料的完整性，這裡只更新 OrganStatus、ModifyUser 和 ModifyDT
        const completeData: any = {
            IsActive: data.status,
            UnbindingDT: data.UnbindingDT
        };

        const existingRecord = await this.caseManagerBindingRepository.findOne({
            where: {
                BindingId: data.BindingId,
            },
        });

        // 資料[變更]
        if (existingRecord) {

            await this.caseManagerBindingRepository.update(existingRecord.BindingId, completeData);
        } else {
            // 資料不存在，丟出具體錯誤
            throw new Error(`找不到綁定資料 ${data.BindingId}`);
        }

        return existingRecord.CaseManagerId;
    }

    // 新增綁定資料
    async createBinding(info: {
        HospitalDoctorId: string;
        CaseManagerId: string;
    }) {
        const newBinding = this.caseManagerBindingRepository.create({
            DoctorId: info.HospitalDoctorId,
            CaseManagerId: info.CaseManagerId,
            IsActive: '1',
            BindingDT: new Date(),
        });

        await this.caseManagerBindingRepository.save(newBinding);
    }


}
