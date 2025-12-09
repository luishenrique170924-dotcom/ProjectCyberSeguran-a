import { Injectable } from '@nestjs/common';
import * as CryptoJS from 'crypto-js';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class EncryptionService {
  constructor(private configService: ConfigService) {}

  encrypt(data: string): string {
    const key = this.configService.get('AES_SECRET');
    return CryptoJS.AES.encrypt(data, key).toString();
  }

  decrypt(ciphertext: string): string {
    const key = this.configService.get('AES_SECRET');
    const bytes = CryptoJS.AES.decrypt(ciphertext, key);
    return bytes.toString(CryptoJS.enc.Utf8);
  }
}
