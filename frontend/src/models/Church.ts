export interface Church {
  id: string;
  name: string;
  createdById: string;
  inviteToken: string;
  createdAt: string;
  updatedAt: string;
  memberCount?: number;
}

export type ChurchInvite = Pick<Church, 'name'>;
