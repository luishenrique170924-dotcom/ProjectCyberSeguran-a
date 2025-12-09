import { Injectable } from '@nestjs/common';
import axios from 'axios';
import * as crypto from 'crypto';

@Injectable()
export class PasswordCheckService {
  async isPasswordPwned(password: string): Promise<boolean> {
    // SHA1 hash
    const sha1 = crypto.createHash('sha1').update(password).digest('hex').toUpperCase();
    const prefix = sha1.slice(0, 5);
    const suffix = sha1.slice(5);

    const res = await axios.get(`https://api.pwnedpasswords.com/range/${prefix}`);
    const hashes = res.data.split('\n');

    return hashes.some(line => line.startsWith(suffix));
  }
}
