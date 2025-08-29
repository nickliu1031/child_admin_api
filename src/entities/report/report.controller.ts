import { Controller, Post, Body, Res } from '@nestjs/common';
import { ReportService } from './report.service';

@Controller('report')
export class ReportController {
  constructor(private readonly reportService: ReportService) { }

  @Post('get_report')
  async get_report(@Body() data: any, @Res() res: any): Promise<any> {
    const report_res = await this.reportService.data_get_report(data);
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Access-Control-Expose-Headers', 'Content-Disposition');
    const filename = encodeURIComponent(report_res.object.filename);
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.send(report_res.object.buffer);
  }
}
