import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { randomBytes } from 'node:crypto';
import type { Prisma } from '@/generated/prisma/client';
import { PrismaService } from '@/prisma/prisma.service';
import { CreateChurchDto } from './dto/create-church.dto';
import { JoinChurchDto } from './dto/join-church.dto';
import { UpdateChurchDto } from './dto/update-church.dto';

@Injectable()
export class ChurchService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(userId: string) {
    const memberships = await this.prisma.churchMember.findMany({
      where: { userId },
      orderBy: { joinedAt: 'asc' },
      select: {
        church: {
          include: { _count: { select: { members: true } } },
        },
      },
    });

    return memberships.map(({ church: { _count, ...church } }) => ({
      ...church,
      memberCount: _count.members,
    }));
  }

  async findByInviteToken(inviteToken: string) {
    const church = await this.prisma.church.findUnique({
      where: { inviteToken },
      select: { name: true },
    });
    if (!church) {
      throw new NotFoundException('Приглашение недействительно');
    }

    return church;
  }

  create(userId: string, dto: CreateChurchDto) {
    return this.prisma.$transaction(async (tx) => {
      const church = await tx.church.create({
        data: {
          name: dto.name,
          createdById: userId,
          inviteToken: randomBytes(14).toString('base64url'),
          members: { create: { userId } },
        },
      });

      await tx.user.update({
        where: { id: userId },
        data: { activeChurchId: church.id },
      });

      return church;
    });
  }

  join(userId: string, dto: JoinChurchDto) {
    return this.prisma.$transaction(async (tx) => {
      const church = await tx.church.findUnique({
        where: { inviteToken: dto.inviteToken },
      });
      if (!church) {
        throw new NotFoundException('Приглашение не найдено');
      }

      await tx.churchMember.upsert({
        where: { userId_churchId: { userId, churchId: church.id } },
        create: { userId, churchId: church.id },
        update: {},
      });

      await tx.user.update({
        where: { id: userId },
        data: { activeChurchId: church.id },
      });

      return church;
    });
  }

  async setCurrent(userId: string, churchId: string) {
    const { count } = await this.prisma.user.updateMany({
      where: {
        id: userId,
        churchMemberships: { some: { churchId } },
      },
      data: { activeChurchId: churchId },
    });

    if (count === 0) {
      throw new NotFoundException('Церковь не найдена');
    }

    return { activeChurchId: churchId };
  }

  async update(userId: string, churchId: string, dto: UpdateChurchDto) {
    if (dto.name === undefined && dto.refreshInviteToken !== true) {
      throw new BadRequestException(
        'Укажите название или запросите обновление токена приглашения',
      );
    }

    const church = await this.prisma.church.findFirst({
      where: { id: churchId, members: { some: { userId } } },
    });
    if (!church) {
      throw new NotFoundException('Церковь не найдена');
    }
    if (church.createdById !== userId) {
      throw new ForbiddenException('Операция доступна только создателю церкви');
    }

    const data: Prisma.ChurchUpdateInput = {};
    if (dto.name !== undefined) data.name = dto.name;
    if (dto.refreshInviteToken) {
      data.inviteToken = randomBytes(14).toString('base64url');
    }

    return this.prisma.church.update({
      where: { id: churchId },
      data,
    });
  }

  remove(userId: string, churchId: string) {
    return this.prisma.$transaction(async (tx) => {
      const church = await tx.church.findFirst({
        where: { id: churchId, members: { some: { userId } } },
      });
      if (!church) {
        throw new NotFoundException('Церковь не найдена');
      }
      if (church.createdById !== userId) {
        throw new ForbiddenException(
          'Операция доступна только создателю церкви',
        );
      }

      const currentUsers = await tx.user.findMany({
        where: { activeChurchId: churchId },
        select: {
          id: true,
          churchMemberships: {
            where: { churchId: { not: churchId } },
            orderBy: { joinedAt: 'asc' },
            take: 1,
            select: { churchId: true },
          },
        },
      });

      for (const user of currentUsers) {
        await tx.user.update({
          where: { id: user.id },
          data: { activeChurchId: user.churchMemberships[0]?.churchId ?? null },
        });
      }

      await tx.church.delete({ where: { id: churchId } });

      return tx.user.findUniqueOrThrow({
        where: { id: userId },
        select: { activeChurchId: true },
      });
    });
  }
}
