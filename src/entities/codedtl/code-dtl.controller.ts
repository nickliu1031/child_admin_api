import { Controller, Post, Body} from '@nestjs/common';
import { CodeDtlService } from './code-dtl.service';

@Controller('code-dtl')
export class CodeDtlController {
  constructor(private readonly codeDtlService: CodeDtlService) { }

  @Post('code_id')
  async find_code_id(@Body('codeId') codeId: string): Promise<any> {
    return this.codeDtlService.findByCodeId(codeId);
  }
}
