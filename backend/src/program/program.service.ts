import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import type { Prisma } from '@/generated/prisma/client';
import { PrismaService } from '@/prisma/prisma.service';
import { CreateProgramDto } from './dto/create-program.dto';
import { UpdateProgramDto } from './dto/update-program.dto';
import { UpdateProgramSongDto } from './dto/update-program-song.dto';
import { AuthUser } from '@/types';

@Injectable()
export class ProgramService {
  private readonly logger = new Logger(ProgramService.name);

  constructor(private readonly prisma: PrismaService) {}

  private readonly programInclude = {
    songs: {
      include: { song: true },
      orderBy: { order: 'asc' as const },
    },
  };

  async create(churchId: string, dto: CreateProgramDto, user: AuthUser) {
    const program = await this.prisma.program.create({
      data: {
        church: { connect: { id: churchId } },
        name: dto.name,
        date: new Date(dto.date),
        songs: {
          create: dto.songsId.map((songId, index) => ({
            song: { connect: { id: songId, churchId } },
            order: index + 1,
          })),
        },
      },
      include: this.programInclude,
    });

    this.logger.log({
      message: `${user.fullName} создал программу "${program.name}"`,
      churchId,
      programId: program.id,
      userId: user.id,
    });
    return program;
  }

  findAll(churchId: string) {
    return this.prisma.program.findMany({
      where: { churchId },
      orderBy: { createdAt: 'desc' },
      include: this.programInclude,
    });
  }

  async findOne(churchId: string, id: number) {
    const program = await this.prisma.program.findUnique({
      where: { id, churchId },
      include: this.programInclude,
    });
    if (!program) throw new NotFoundException('Программа не найдена');
    return program;
  }

  async update(
    churchId: string,
    id: number,
    dto: UpdateProgramDto,
    user: AuthUser,
  ) {
    const updatedProgram = await this.prisma.$transaction(
      async (tx) => {
        const program = await tx.program.findUnique({
          where: { id, churchId },
          include: { songs: true },
        });
        if (!program) throw new NotFoundException('Программа не найдена');
        const data: Prisma.ProgramUpdateInput = {
          name: dto.name ?? undefined,
          date: dto.date ?? undefined,
          isArchived: dto.isArchived ?? undefined,
          isFavorite: dto.isFavorite ?? undefined,
        };

        if (dto.songsId != null) {
          data.songs = {
            deleteMany: {},
            create: dto.songsId.map((songId, index) => ({
              song: { connect: { id: songId, churchId } },
              order: index + 1,
              key: program.songs.find((song) => song.songId === songId)?.key,
            })),
          };
        }

        return tx.program.update({
          where: { id, churchId },
          data,
          include: this.programInclude,
        });
      },
      { isolationLevel: 'Serializable' },
    );

    this.logger.log({
      message: `${user.fullName} изменил программу "${updatedProgram.name}"`,
      churchId,
      programId: id,
      userId: user.id,
    });
    return updatedProgram;
  }

  async findProgramSong(churchId: string, programId: number, songId: number) {
    const programSong = await this.prisma.programSong.findUnique({
      where: {
        programId_songId: { programId, songId },
        program: { churchId },
      },
      include: { song: true },
    });
    if (!programSong)
      throw new NotFoundException('Песня не найдена в программе');
    return programSong;
  }

  async updateProgramSong(
    churchId: string,
    programId: number,
    songId: number,
    dto: UpdateProgramSongDto,
    user: AuthUser,
  ) {
    const programSong = await this.prisma.programSong.update({
      where: {
        programId_songId: { programId, songId },
        program: { churchId },
      },
      data: { key: dto.key, order: dto.order ?? undefined },
      include: { song: true },
    });

    this.logger.log({
      message: `${user.fullName} изменил песню "${programSong.song.name}" в программе`,
      churchId,
      programId,
      songId,
      userId: user.id,
    });
    return programSong;
  }

  async remove(churchId: string, id: number, user: AuthUser) {
    const program = await this.prisma.program.delete({
      where: { id, churchId },
    });

    this.logger.log({
      message: `${user.fullName} удалил программу "${program.name}"`,
      churchId,
      programId: id,
      userId: user.id,
    });
    return program;
  }
}
