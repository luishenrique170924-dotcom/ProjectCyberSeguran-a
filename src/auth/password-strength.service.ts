import { Injectable } from '@nestjs/common';

@Injectable()
export class PasswordStrengthService {
  validate(password: string): boolean {
    const minLength = /.{8,}/;
    const upper = /[A-Z]/;
    const lower = /[a-z]/;
    const number = /[0-9]/;
    const special = /[!@#$%^&*(),.?":{}|<>]/;
    const noSpaces = /^\S*$/;

    return minLength.test(password) &&
           upper.test(password) &&
           lower.test(password) &&
           number.test(password) &&
           special.test(password) &&
           noSpaces.test(password);
  }
}
