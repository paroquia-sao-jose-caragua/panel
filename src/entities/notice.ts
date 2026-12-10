export type NoticeScope = 'parish' | 'diocesan';

export type Notice = {
  id: string;
  scope: NoticeScope;
  title: string;
  summary: string;
  description: string;
  category: string;
  imageId: string;
  actionText?: string | null;
  actionUrl?: string | null;
  eventDate?: string | null;
  eventTime?: string | null;
  eventLocation?: string | null;
  sortOrder: number;
  active: boolean;
  startsAt: string;
  endsAt: string;
  createdAt: string;
  updatedAt?: string | null;
};
