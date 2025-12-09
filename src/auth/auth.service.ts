import { Injectable, ConflictException, BadRequestException, InternalServerErrorException } from '@nestjs/common';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from '../users/users.entity';
import * as argon2 from 'argon2';
import { PasswordStrengthService } from './password-strength.service';
import { PasswordCheckService } from './password-check.service';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>, // Acesso ao banco

    private passwordStrengthService: PasswordStrengthService, // Regras de senha forte
    private passwordCheckService: PasswordCheckService,       // Verifica senhas vazadas

    private jwtService: JwtService, // Biblioteca JWT do Nest
  ) {}

  // --- REGISTRO DE USUÁRIO ---
  async register(email: string, password: string) {
    try {
      // Verifica se o e-mail já está no banco
      const existingUser = await this.userRepository.findOne({ where: { email } });
      if (existingUser) throw new ConflictException('E-mail já cadastrado');

      // Impede senha fraca
      if (!this.passwordStrengthService.validate(password)) {
        throw new BadRequestException('Senha não atende aos requisitos de segurança');
      }

      // Checa se senha já vazou em bases de dados públicas (HIBP)
      const isPwned = await this.passwordCheckService.isPasswordPwned(password);
      if (isPwned) {
        throw new BadRequestException('Senha vazada. Escolha outra.');
      }

      // Gera hash da senha usando Argon2 (mais seguro que bcrypt)
      const passwordHash = await argon2.hash(password);

      // Cria o usuário com histórico de senhas
      const user = this.userRepository.create({
        email,
        passwordHash,
        passwordHistory: [passwordHash], // Salva o hash da senha no histórico
      });

      // Salva no banco
      await this.userRepository.save(user);

      return { message: 'Usuário cadastrado com sucesso' };
    } catch (error) {
      console.error(error);
      throw new InternalServerErrorException('Erro ao cadastrar usuário');
    }
  }

  // --- LOGIN ---
  async login(email: string, password: string) {
    try {
      // Busca o usuário pelo e-mail
      const user = await this.userRepository.findOne({ where: { email } });
      if (!user) throw new BadRequestException('E-mail ou senha incorretos');

      // Verifica se a senha fornecida corresponde ao hash
      const isValid = await argon2.verify(user.passwordHash, password);
      if (!isValid) throw new BadRequestException('E-mail ou senha incorretos');

      // Gera o token JWT contendo ID e e-mail
      const token = this.jwtService.sign({
        sub: user.id,   // subject → ID do usuário
        email: user.email,
      });

      return {
        message: 'Login realizado com sucesso',
        access_token: token, // Token para acessar rotas protegidas
      };
    } catch (error) {
      console.error('Erro ao fazer login:', error);
      throw new InternalServerErrorException('Erro ao fazer login');
    }
  }

  // --- TROCA DE SENHA ---
  async changePassword(userId: number, newPassword: string) {
    // Busca o usuário pelo ID
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) throw new BadRequestException('Usuário não encontrado');

    // Verifica regras de senha forte
    if (!this.passwordStrengthService.validate(newPassword)) {
      throw new BadRequestException('Senha não atende aos requisitos de segurança');
    }

    // Impede reutilizar senhas antigas
    for (const oldHash of user.passwordHistory || []) {
      if (await argon2.verify(oldHash, newPassword)) {
        throw new BadRequestException('Senha já utilizada anteriormente');
      }
    }

    // Gera hash da nova senha
    const newHash = await argon2.hash(newPassword);
    user.passwordHash = newHash;

    // Atualiza histórico (máximo 5 senhas)
    user.passwordHistory.push(newHash);
    if (user.passwordHistory.length > 5) user.passwordHistory.shift();

    await this.userRepository.save(user);

    return { message: 'Senha alterada com sucesso' };
  }
}
