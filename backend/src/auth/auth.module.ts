import { Module } from '@nestjs/common';
import { PrismaModule } from '@/prisma/prisma.module';
import { AuthController } from './auth.controller';
import { AuthRequestGuard } from './auth-request.guard';
import { AuthService } from './auth.service';
import { SessionGuard } from './session.guard';
import { MailModule } from './mail.module';

@Module({
  imports: [PrismaModule, MailModule],
  controllers: [AuthController],
  providers: [AuthService, AuthRequestGuard, SessionGuard],
  exports: [AuthService, AuthRequestGuard, SessionGuard],
})
export class AuthModule {}
