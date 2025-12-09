import { Controller, Post, Body, Put, UseGuards, Req } from '@nestjs/common';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { AuthGuard } from '@nestjs/passport';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  register(@Body() data: RegisterDto) {
    return this.authService.register(data.email, data.password);
  }

  @Post('login')
  login(@Body() data: LoginDto) {
    return this.authService.login(data.email, data.password);
  }

  //  AINDA NÃO PROTEGIDA — funciona exatamente como antes
  @Put('change-password')
  changePassword(
    @Body('userId') userId: number,
    @Body('newPassword') newPassword: string,
  ) {
    return this.authService.changePassword(userId, newPassword);
  }

  // 🔥 PROFILE – agora está 100% correto com JWT
  @UseGuards(AuthGuard('jwt'))
  @Post('profile')
  getProfile(@Req() req) {
    return {
      message: 'Perfil carregado com sucesso',
      user: req.user, // vem da JwtStrategy
    };
  }
}





    

   


