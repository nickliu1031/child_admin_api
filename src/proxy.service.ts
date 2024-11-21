import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import axios from 'axios';

@Injectable()
export class ProxyService {
  async fetchExternalContent(url: string): Promise<string> {
    try {
      const response = await axios.get(url);
      return response.data; // 回傳外部HTML
    } catch (error) {
      throw new HttpException('Error fetching external content', HttpStatus.BAD_REQUEST);
    }
  }
}