import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CaseManagerBinding } from './CaseManagerBinding.entity';
import { Account } from '../account/account.entity';

@Injectable()
export class CaseManagerBindingService {
    constructor(
        @InjectRepository(CaseManagerBinding)
        private caseManagerBindingRepository: Repository<CaseManagerBinding>,
        @InjectRepository(Account)
        private accountRepository: Repository<Account>
    ) { }

    async findAll(): Promise<CaseManagerBinding[]> {
        return this.caseManagerBindingRepository.find();
    }

    async findOne(BindingId: number): Promise<CaseManagerBinding> {
        return this.caseManagerBindingRepository.findOneBy({ BindingId: BindingId });
    }

    // 個管員綁定狀態查詢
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
                'binding.IsActive AS status', //個管員綁定狀態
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

        // 根據unit_id排序
        query.orderBy('account.unit_id', 'ASC');

        const result = await query.getRawMany();
        return result;
    }

    // 變更個管員綁定狀態
    async changeBindingStatus(
        data: {
            BindingId: number;
            status: string
        }
    ): Promise<{ BindingId: number }> {

        // 確保傳入資料的完整性，這裡只更新 OrganStatus、ModifyUser 和 ModifyDT
        const completeData: any = {
            IsActive: data.status,
            UnbindingDT: new Date(),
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

        return { BindingId: data.BindingId };
    }

    // 新增綁定資料
    async createBinding(info: {
        DoctorId: string;
        CaseManagerId: number;
        IsActive: string;
    }) {
        const newBinding = this.caseManagerBindingRepository.create({
            DoctorId: info.DoctorId,
            CaseManagerId: info.CaseManagerId,
            IsActive: info.IsActive,
            BindingDT: new Date(),
        });

        await this.caseManagerBindingRepository.save(newBinding);
    }


}
