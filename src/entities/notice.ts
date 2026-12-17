export type NoticeScope = 'parish' | 'diocesan';

export type NoticeCoverPosition = 'top' | 'center' | 'bottom';

export type Notice = {
  id: string;
  scope: NoticeScope;
  title: string;
  summary: string;
  description: string;
  category: string;
  imageId: string;
  coverImageId?: string | null;
  coverPosition?: NoticeCoverPosition;
  actionText?: string | null;
  actionUrl?: string | null;
  eventDate?: string | null;
  eventTime?: string | null;
  eventLocation?: string | null;
  sortOrder: number;
  featured?: boolean;
  active: boolean;
  startsAt: string;
  endsAt: string;
  createdAt: string;
  updatedAt?: string | null;
};
