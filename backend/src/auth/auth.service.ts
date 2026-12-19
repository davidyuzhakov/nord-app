import {
  BadRequestException,
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import * as argon2 from 'argon2';
import { PrismaService } from '@/prisma/prisma.service';
import { LoginDto, RegisterDto, UpdateMeDto } from './dto/auth.dto';
import { createHash, randomBytes } from 'node:crypto';
import { getFrontendOrigin } from './auth.config';
import { MailService } from './mail.service';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly mailService: MailService,
  ) {}

  async register(dto: RegisterDto) {
    const existingUser = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });

    if (existingUser) {
      throw new ConflictException('Этот email уже зарегистрирован');
    }

    const passwordHash = await argon2.hash(dto.password, {
      type: argon2.argon2id,
      memoryCost: 19456,
      timeCost: 2,
      parallelism: 1,
    });

    return await this.prisma.user.create({
      data: {
        fullName: dto.fullName,
        email: dto.email,
        passwordHash,
      },
      select: {
        id: true,
        email: true,
        fullName: true,
      },
    });
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });

    if (!user || !(await argon2.verify(user.passwordHash, dto.password))) {
      throw new UnauthorizedException('Неверный email или пароль');
    }

    return {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      activeChurchId: user.activeChurchId,
    };
  }

  async getMe(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        fullName: true,
        activeChurchId: true,
      },
    });

    if (!user) throw new UnauthorizedException('Пользователь не найден');

    return user;
  }

  async updateMe(userId: string, dto: UpdateMeDto) {
    return this.prisma.user.update({
      where: { id: userId },
      data: { fullName: dto.fullName },
      select: {
        id: true,
        email: true,
        fullName: true,
        activeChurchId: true,
      },
    });
  }

  async deleteMe(userId: string) {
    const church = await this.prisma.church.findFirst({
      where: {
        createdById: userId,
      },
    });

    if (church)
      throw new BadRequestException(
        'Нельзя удалить аккаунт, пока вы являетесь создателем церкви',
      );

    await this.prisma.user.delete({
      where: { id: userId },
    });
  }

  async forgotPassword(email: string) {
    const user = await this.prisma.user.findUnique({ where: { email: email } });

    if (!user) return;

    const rawToken = randomBytes(32).toString('hex');
    const tokenHash = this.hashToken(rawToken);
    const expiresAt = new Date(Date.now() + 30 * 60 * 1000);

    await this.prisma.$transaction([
      this.prisma.passwordResetToken.deleteMany({
        where: { userId: user.id },
      }),
      this.prisma.passwordResetToken.create({
        data: {
          tokenHash,
          expiresAt,
          userId: user.id,
        },
      }),
    ]);

    const resetUrl = new URL('/reset-password', getFrontendOrigin());
    resetUrl.searchParams.set('token', rawToken);

    await this.mailService.sendPasswordResetEmail(
      user.email,
      resetUrl.toString(),
    );
  }

  async resetPassword(newPassword: string, token: string) {
    const tokenHash = this.hashToken(token);
    const resetToken = await this.prisma.passwordResetToken.findUnique({
      where: { tokenHash },
    });

    if (!resetToken || resetToken.expiresAt.getTime() <= Date.now()) {
      if (resetToken) {
        await this.prisma.passwordResetToken.delete({ where: { tokenHash } });
      }

      throw new BadRequestException(
        'Ссылка для сброса пароля недействительна или устарела',
      );
    }

    const passwordHash = await argon2.hash(newPassword, {
      type: argon2.argon2id,
      memoryCost: 19456,
      timeCost: 2,
      parallelism: 1,
    });

    await this.prisma.$transaction([
      this.prisma.passwordResetToken.deleteMany({
        where: { userId: resetToken.userId },
      }),
      this.prisma.user.update({
        where: { id: resetToken.userId },
        data: {
          passwordHash,
        },
      }),
      this.prisma.$executeRaw`
        DELETE FROM "Session"
        WHERE sess->>'userId' = ${resetToken.userId}
      `,
    ]);
  }

  private hashToken(token: string): string {
    return createHash('sha256').update(token).digest('hex');
  }
}
