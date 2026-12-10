import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import type { LoginInput, RegisterBakeryInput } from '@cakehub/shared';
import { AuthService } from './auth.service';
import { JwtAuthGuard } from './jwt-auth.guard';
import { CurrentUser, type AuthUser } from './current-user.decorator';
import { PrismaService } from '../prisma/prisma.service';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly prisma: PrismaService,
  ) {}

  @Post('login')
  login(@Body() body: LoginInput) {
    return this.authService.login(body);
  }

  @Post('register-bakery')
  registerBakery(@Body() body: RegisterBakeryInput) {
    return this.authService.registerBakery(body);
  }

  @UseGuards(JwtAuthGuard)
  @Get('me')
  async me(@CurrentUser() user: AuthUser) {
    const full = await this.prisma.user.findUnique({
      where: { id: user.id },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        bakeryId: true,
        bakery: { select: { id: true, name: true, slug: true } },
      },
    });
    return full;
  }
}
