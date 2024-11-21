import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { QAData } from './qadata.entity';

@Injectable()
export class QADataService {
  constructor(
    @InjectRepository(QAData)
    private qaRepository: Repository<QAData>,
  ) {}

  async create(data: Partial<QAData>): Promise<QAData> {
    const newEntry = this.qaRepository.create(data);
    return this.qaRepository.save(newEntry);
  }

  async findAll(): Promise<QAData[]> {
    return this.qaRepository.find();
  }

  async findOne(QA_ID: number): Promise<QAData> {
    return this.qaRepository.findOneBy({ QA_ID });
  }

  async search(searchParams: any) {
    const query = this.qaRepository
      .createQueryBuilder('qadata')
        .leftJoinAndSelect(
          'CODE_DTL', 
          'code', 
          "code.CODE_ID = 'QA_TYPE' AND code.CODE_NO = qadata.CLASS_CODE")
        .where('GETDATE() BETWEEN qadata.ST_DT AND qadata.ED_DT')
        .select([
          'code.CODE_DTL_DESC AS CLASS_TYPE ',
          'qadata.QA_ID AS QA_ID ', 
          'qadata.TITLE AS TITLE ', 
          'qadata.ST_DT AS ST_DT ', 
          'qadata.ED_DT AS ED_DT ',
          'qadata.CONTENT AS CONTENT '
        ]);


    if (searchParams.class_code) {
      query.andWhere('qadata.CLASS_CODE = :class_code', {
        class_code: searchParams.class_code,
      });
    }

    return query.getRawMany();
  }


}
