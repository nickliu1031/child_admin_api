import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Video } from './videos.entity';
import { CommonService } from '../../common/common.service';

@Injectable()
export class videosService {
  constructor(
    private readonly commonService: CommonService,

    @InjectRepository(Video)
    private VideoRepository: Repository<Video>,
  ) {

    const config = this.commonService.get('elearning');

    this.coreTraining = config.coreTraining;
    this.specialTraining = config.specialTraining;
    this.systemOperation = config.systemOperation;
    this.practice = config.practice;
  }

  coreTraining = 0;
  specialTraining = 0;
  systemOperation = 0;
  practice = 0;

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  async data_videos_list(data: any): Promise<any> {
    const { video_name, selected } = data;

    // 動態組合 where 條件
    const where: any = {
      del_flag: 'N',
    };

    if (video_name && video_name.trim() !== '') {
      // 模糊查詢
      where.video_name = () => `video_name LIKE '%${video_name.trim()}%'`;
    }

    if (selected !== null && selected !== undefined && selected !== '') {
      where.selected = selected;
    }

    // 處理 video_name LIKE 條件
    let query = this.VideoRepository.createQueryBuilder('video')
      .select([
        'video.video_id',
        'video.video_name',
        'video.video_url',
        'video.selected',
        'video.start_date',
        'video.end_date'
      ])
      .where('video.del_flag = :del_flag', { del_flag: 'N' });

    if (video_name && video_name.trim() !== '') {
      query = query.andWhere('video.video_name LIKE :video_name', { video_name: `%${video_name.trim()}%` });
    }

    if (selected !== null && selected !== undefined && selected !== '') {
      query = query.andWhere('video.selected = :selected', { selected });
    }

    query = query.orderBy('video.video_id', 'DESC');

    const result = await query.getMany();

    return result;
  }

  async data_videos_update(data_import: any): Promise<any> {
    const res_json: any = { success: 'N', message: '' };

    try {
      const video_id = data_import.video_id;
      const video_url = data_import.video_url;
      const video_name = data_import.video_name;
      const del_flag = data_import.del_flag;
      const selected = (data_import.selected === true || data_import.selected === 'true');

      let res = await this.VideoRepository.findOne({
        where: {
          video_id: video_id
        }
      });

      if (!res) {
        res = this.VideoRepository.create({
          video_url: video_url,
          video_name: video_name,
          del_flag: del_flag,
          selected: selected
        })

      } else {
        res.video_url = video_url;
        res.video_name = video_name;
        res.selected = selected;
        res.del_flag = del_flag;
      }

      await this.VideoRepository.save(res);

      res_json.success = 'Y';
      res_json.message = 'success';
      res_json.object = 1;

      return res_json;

    } catch (err: any) {
      res_json.message = err.message;
      return res_json;
    }
  }
}
