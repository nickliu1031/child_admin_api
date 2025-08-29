import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CodeDtl } from './code-dtl.entity';

@Injectable()
export class CodeDtlService {
  constructor(
    @InjectRepository(CodeDtl)
    private readonly codeDtlRepository: Repository<CodeDtl>,
  ) { }

  // 查詢 CODE_DTL
  async findByCodeId(
    codeId: string,
  ): Promise<any> {
    return this.codeDtlRepository.find({
      where: {
        codeId: codeId,
      },
      order: {
        ORDER_BY: 'ASC', // 由小到大排序 (升冪)
      },
    });
  }
}
