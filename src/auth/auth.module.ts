import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { User } from '../users/users.entity';
import { PasswordStrengthService } from './password-strength.service';
import { PasswordCheckService } from './password-check.service';
import { JwtStrategy } from './jwt.strategy';

@Module({
  imports: [
    // Conecta o repositório User para injetar no AuthService
    TypeOrmModule.forFeature([User]),

    // Módulo responsável por gerar e validar JWT
    JwtModule.register({
      secret: process.env.JWT_SECRET || 'meusegredo123', // Chave secreta
      signOptions: { expiresIn: '1h' }, // Define tempo de expiração do token
    }),
  ],
  controllers: [AuthController],
  providers: [
    AuthService,
    PasswordStrengthService,  // Serviço para validar força da senha
    PasswordCheckService,     // Verifica se senha já foi vazada em algum leak
    JwtStrategy,              // Estratégia JWT que valida tokens recebidos
  ],
})
export class AuthModule {}
