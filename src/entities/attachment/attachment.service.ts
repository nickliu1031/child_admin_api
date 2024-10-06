import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Attachment } from './attachment.entity';

@Injectable()
export class AttachmentService {
  constructor(
    @InjectRepository(Attachment)
    private attachmentRepository: Repository<Attachment>,
  ) {}

  async create(data: Partial<Attachment>): Promise<Attachment> {
    const newEntry = this.attachmentRepository.create(data);
    return this.attachmentRepository.save(newEntry);
  }

  async findAll(): Promise<Attachment[]> {
    return this.attachmentRepository.find();
  }

  async findOne(attachmentId: number): Promise<Attachment> {
    return this.attachmentRepository.findOneBy({ attachmentId });
  }

  async search(searchParams: any) {
    const query = this.attachmentRepository
      .createQueryBuilder('attachment')
      .select([
        'attachment.attachmentId',
        'attachment.uploadName',
        'attachment.displayName',
      ]);

    if (searchParams.uploadName) {
      query.andWhere('attachment.uploadName = :uploadName', {
        uploadName: searchParams.uploadName,
      });
    }

    return query.getMany();
  }
}
