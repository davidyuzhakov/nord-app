import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { Request } from 'express';
import { AuthRequestGuard } from '@/auth/auth-request.guard';
import { SessionGuard } from '@/auth/session.guard';
import { ActiveChurchGuard } from '@/church/active-church.guard';
import { SongService } from './song.service';
import { CreateSongDto } from './dto/create-song.dto';
import { GetSongsDto } from './dto/get-songs.dto';
import { UpdateSongDto } from './dto/update-song.dto';
import { CurrentUser } from '@/auth/decorators/current-user.decorator';
import { AuthUser } from '@/types';

@Controller('song')
@UseGuards(AuthRequestGuard, SessionGuard)
export class SongController {
  constructor(private readonly songService: SongService) {}

  @Post()
  create(@CurrentUser() user: AuthUser, @Body() dto: CreateSongDto) {
    return this.songService.create(dto, user);
  }

  @Get()
  @UseGuards(ActiveChurchGuard)
  getAllSongs(@Req() request: Request, @Query() dto: GetSongsDto) {
    return this.songService.findAll(request.churchId!, dto);
  }

  @Get(':id')
  @UseGuards(ActiveChurchGuard)
  findOne(@Req() request: Request, @Param('id', ParseIntPipe) id: number) {
    return this.songService.findOne(request.churchId!, id);
  }

  @Patch(':id')
  update(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateSongDto,
  ) {
    return this.songService.update(id, dto, user);
  }

  @Delete(':id')
  remove(@CurrentUser() user: AuthUser, @Param('id', ParseIntPipe) id: number) {
    return this.songService.remove(id, user);
  }
}
