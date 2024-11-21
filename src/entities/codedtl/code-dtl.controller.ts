import { Controller, Get, Query } from '@nestjs/common';
import { CodeDtlService } from './code-dtl.service';
import { CodeDtl } from './code-dtl.entity';

@Controller('code-dtl')
export class CodeDtlController {
  constructor(private readonly codeDtlService: CodeDtlService) {}

  // API 路徑：/code-dtl/find
  @Get('find')
  async findCodeDtl(
    @Query('codeId') codeId: string,
    @Query('codeNo') codeNo: string,
  ): Promise<CodeDtl> {
    const codelist = this.codeDtlService.findByCodeIdAndCodeNo(codeId, codeNo);
    //return this.codeDtlService.findByCodeIdAndCodeNo(codeId, codeNo);
    return codelist;
  }
}
