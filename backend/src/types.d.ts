import type { SongStructureItem } from './song/dto/create-song.dto';
import 'express-session';
import 'express';
import { User } from './generated/prisma/client';

export type AuthUser = Pick<
  User,
  'id' | 'email' | 'fullName' | 'activeChurchId'
>;

declare global {
  namespace PrismaJson {
    type SongStructure = SongStructureItem[];
  }
}

declare module 'express-session' {
  interface SessionData {
    userId?: string;
  }
}

declare module 'express' {
  interface Request {
    churchId?: string;
    user?: AuthUser;
  }
}
