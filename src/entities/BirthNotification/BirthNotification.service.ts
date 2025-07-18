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

    const query = this.BirthNotificationRepository.createQueryBuilder('bn');

    if (data.BirthDay1 && data.BirthDay2) {
      query.andWhere('bn.NBBIRTHDAY BETWEEN :start AND :end', {
        start: data.BirthDay1,
        end: data.BirthDay2,
      });
    } else if (data.BirthDay1) {
      query.andWhere('bn.NBBIRTHDAY >= :start', { start: data.BirthDay1 });
    } else if (data.BirthDay2) {
      query.andWhere('bn.NBBIRTHDAY <= :end', { end: data.BirthDay2 });
    }

    if (data.NBBIRTHADDRNAME) {
      query.andWhere('bn.NBBIRTHADDRNAME = :NBBIRTHADDRNAME', { NBBIRTHADDRNAME: data.NBBIRTHADDRNAME });
    }

    if (data.HOSTNAME) {
      query.andWhere(
        '(bn.HOSTNAME LIKE :HOSTNAME OR bn.NBHOSTID LIKE :HOSTNAME)',
        {
          HOSTNAME: data.HOSTNAME ? `%${data.HOSTNAME}%` : ''
        }
      );
    }

    return await query.getMany();
  }
}
