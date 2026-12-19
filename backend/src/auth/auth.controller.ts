import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  InternalServerErrorException,
  Patch,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { AuthRequestGuard } from './auth-request.guard';
import { AuthService } from './auth.service';
import {
  ForgotPasswordDto,
  LoginDto,
  RegisterDto,
  ResetPasswordDto,
  UpdateMeDto,
} from './dto/auth.dto';
import { CurrentUser } from './decorators/current-user.decorator';
import { SessionGuard } from './session.guard';
import { Throttle } from '@nestjs/throttler';

@Controller('auth')
@UseGuards(AuthRequestGuard)
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  @Throttle({ default: { limit: 3, ttl: 60000 } })
  async register(@Body() dto: RegisterDto, @Req() req: Request) {
    const user = await this.authService.register(dto);
    await this.createSession(req, user.id);

    return user;
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  async login(@Body() dto: LoginDto, @Req() req: Request) {
    const user = await this.authService.login(dto);
    await this.createSession(req, user.id);

    return user;
  }

  @Get('me')
  @UseGuards(SessionGuard)
  async getMe(@CurrentUser('id') userId: string) {
    return this.authService.getMe(userId);
  }

  @Patch('me')
  @UseGuards(SessionGuard)
  updateMe(@CurrentUser('id') userId: string, @Body() dto: UpdateMeDto) {
    return this.authService.updateMe(userId, dto);
  }

  @Delete('me')
  @UseGuards(SessionGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteMe(
    @CurrentUser('id') userId: string,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    await this.authService.deleteMe(userId);
    await new Promise<void>((resolve, reject) => {
      req.session.destroy((err) => {
        if (err)
          reject(
            new InternalServerErrorException('Не удалось выйти из аккаунта'),
          );
        else resolve();
      });
    });

    res.clearCookie('connect.sid');
  }

  @Post('logout')
  @HttpCode(HttpStatus.NO_CONTENT)
  async logout(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ): Promise<void> {
    await new Promise<void>((resolve, reject) => {
      req.session.destroy((err) => {
        if (err)
          reject(
            new InternalServerErrorException('Не удалось выйти из аккаунта'),
          );
        else resolve();
      });
    });

    res.clearCookie('connect.sid');
  }

  @Post('forgot-password')
  @HttpCode(HttpStatus.NO_CONTENT)
  @Throttle({ default: { limit: 3, ttl: 60000 } })
  async forgotPassword(@Body() dto: ForgotPasswordDto) {
    return this.authService.forgotPassword(dto.email);
  }

  @Post('reset-password')
  @HttpCode(HttpStatus.NO_CONTENT)
  async resetPassword(@Body() dto: ResetPasswordDto) {
    return this.authService.resetPassword(dto.newPassword, dto.token);
  }

  private async createSession(req: Request, userId: string) {
    await new Promise<void>((resolve, reject) => {
      req.session.regenerate((err) => {
        if (err) {
          reject(new InternalServerErrorException('Не удалось создать сессию'));
        } else {
          resolve();
        }
      });
    });

    req.session.userId = userId;
  }
}
