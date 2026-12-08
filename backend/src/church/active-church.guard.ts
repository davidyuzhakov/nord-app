import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service';
import { Request } from 'express';

@Injectable()
export class ActiveChurchGuard implements CanActivate {
  constructor(private readonly prisma: PrismaService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request>();
    const userId = request.session.userId;
    const churchId = request.user?.activeChurchId;

    if (!userId) {
      throw new UnauthorizedException('Требуется авторизация');
    }

    if (!churchId) {
      throw new ForbiddenException('Сначала выберите церковь');
    }

    const membership = await this.prisma.churchMember.findUnique({
      where: {
        userId_churchId: { userId, churchId },
      },
      select: { churchId: true },
    });

    if (!membership) {
      throw new ForbiddenException('Нет доступа к выбранной церкви');
    }

    request.churchId = churchId;
    return true;
  }
}
