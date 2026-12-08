import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  ParseIntPipe,
  Req,
  UseGuards,
} from '@nestjs/common';
import { Request } from 'express';
import { AuthRequestGuard } from '@/auth/auth-request.guard';
import { SessionGuard } from '@/auth/session.guard';
import { ActiveChurchGuard } from '@/church/active-church.guard';
import { ProgramService } from './program.service';
import { CreateProgramDto } from './dto/create-program.dto';
import { UpdateProgramDto } from './dto/update-program.dto';
import { UpdateProgramSongDto } from './dto/update-program-song.dto';
import { CurrentUser } from '@/auth/decorators/current-user.decorator';
import { AuthUser } from '@/types';

@Controller('program')
@UseGuards(AuthRequestGuard, SessionGuard, ActiveChurchGuard)
export class ProgramController {
  constructor(private readonly programService: ProgramService) {}

  @Post()
  create(
    @Req() request: Request,
    @Body() createProgramDto: CreateProgramDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.programService.create(
      request.churchId!,
      createProgramDto,
      user,
    );
  }

  @Get()
  findAll(@Req() request: Request) {
    return this.programService.findAll(request.churchId!);
  }

  @Get(':id')
  findOne(@Req() request: Request, @Param('id', ParseIntPipe) id: number) {
    return this.programService.findOne(request.churchId!, id);
  }

  @Get(':id/songs/:songId')
  findProgramSong(
    @Req() request: Request,
    @Param('id', ParseIntPipe) id: number,
    @Param('songId', ParseIntPipe) songId: number,
  ) {
    return this.programService.findProgramSong(request.churchId!, id, songId);
  }

  @Patch(':id')
  update(
    @Req() request: Request,
    @Param('id', ParseIntPipe) id: number,
    @Body() updateProgramDto: UpdateProgramDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.programService.update(
      request.churchId!,
      id,
      updateProgramDto,
      user,
    );
  }

  @Patch(':id/songs/:songId')
  updateProgramSong(
    @Req() request: Request,
    @Param('id', ParseIntPipe) id: number,
    @Param('songId', ParseIntPipe) songId: number,
    @Body() dto: UpdateProgramSongDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.programService.updateProgramSong(
      request.churchId!,
      id,
      songId,
      dto,
      user,
    );
  }

  @Delete(':id')
  remove(
    @Req() request: Request,
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: AuthUser,
  ) {
    return this.programService.remove(request.churchId!, id, user);
  }
}
