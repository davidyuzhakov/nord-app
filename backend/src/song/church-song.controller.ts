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
import { ChurchSongService } from './church-song.service';
import { CreateSongDto } from './dto/create-song.dto';
import { GetSongsDto } from './dto/get-songs.dto';
import { UpdateSongDto } from './dto/update-song.dto';
import { CurrentUser } from '@/auth/decorators/current-user.decorator';
import { AuthUser } from '@/types';

@Controller('church-song')
@UseGuards(AuthRequestGuard, SessionGuard, ActiveChurchGuard)
export class ChurchSongController {
  constructor(private readonly churchSongService: ChurchSongService) {}

  @Get()
  findAll(@Req() request: Request, @Query() dto: GetSongsDto) {
    return this.churchSongService.findAll(request.churchId!, dto);
  }

  @Get(':id')
  findOne(@Req() request: Request, @Param('id', ParseIntPipe) id: number) {
    return this.churchSongService.findOne(request.churchId!, id);
  }

  @Post()
  create(
    @Req() request: Request,
    @Body() dto: CreateSongDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.churchSongService.create(request.churchId!, dto, user);
  }

  @Post('from-catalog/:songId')
  addFromCatalog(
    @Req() request: Request,
    @Param('songId', ParseIntPipe) songId: number,
    @CurrentUser() user: AuthUser,
  ) {
    return this.churchSongService.addFromCatalog(
      request.churchId!,
      songId,
      user,
    );
  }

  @Patch(':id')
  update(
    @Req() request: Request,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateSongDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.churchSongService.update(request.churchId!, id, dto, user);
  }

  @Delete(':id')
  remove(
    @Req() request: Request,
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: AuthUser,
  ) {
    return this.churchSongService.remove(request.churchId!, id, user);
  }
}
