import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { AuthRequestGuard } from '@/auth/auth-request.guard';
import { SessionGuard } from '@/auth/session.guard';
import { ChurchService } from './church.service';
import { CreateChurchDto } from './dto/create-church.dto';
import { JoinChurchDto } from './dto/join-church.dto';
import { UpdateChurchDto } from './dto/update-church.dto';
import { CurrentUser } from '@/auth/decorators/current-user.decorator';

@Controller('church')
@UseGuards(AuthRequestGuard, SessionGuard)
export class ChurchController {
  constructor(private readonly churchService: ChurchService) {}

  @Get()
  findAll(@CurrentUser('id') userId: string) {
    return this.churchService.findAll(userId);
  }

  @Get('invite/:inviteToken')
  findByInviteToken(@Param() dto: JoinChurchDto) {
    return this.churchService.findByInviteToken(dto.inviteToken);
  }

  @Post()
  create(@CurrentUser('id') userId: string, @Body() dto: CreateChurchDto) {
    return this.churchService.create(userId, dto);
  }

  @Post('join')
  @HttpCode(HttpStatus.OK)
  join(@CurrentUser('id') userId: string, @Body() dto: JoinChurchDto) {
    return this.churchService.join(userId, dto);
  }

  @Patch('current')
  setCurrent(
    @CurrentUser('id') userId: string,
    @Body('churchId', new ParseUUIDPipe()) churchId: string,
  ) {
    return this.churchService.setCurrent(userId, churchId);
  }

  @Patch(':id')
  update(
    @CurrentUser('id') userId: string,
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: UpdateChurchDto,
  ) {
    return this.churchService.update(userId, id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  remove(
    @CurrentUser('id') userId: string,
    @Param('id', new ParseUUIDPipe()) id: string,
  ) {
    return this.churchService.remove(userId, id);
  }
}
