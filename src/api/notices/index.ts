import { api } from '../utils/api';
import type {
  Notice,
  NoticeCoverPosition,
  NoticeScope,
} from '@/entities/notice';

export type NoticePayload = {
  scope: NoticeScope;
  title: string;
  summary: string;
  description: string;
  category: string;
  imageId: string;
  coverImageId: string;
  coverPosition: NoticeCoverPosition;
  featured: boolean;
  actionText?: string | null;
  actionUrl?: string | null;
  eventDate?: string | null;
  eventTime?: string | null;
  eventLocation?: string | null;
  sortOrder?: number;
  active: boolean;
  startsAt: string;
  endsAt: string;
};

export async function listNotices() {
  return api<{ notices: Notice[] }>('/notices');
}

export async function getNotice(id: string) {
  return api<{ notice: Notice }>(`/notices/${id}`);
}

export async function createNotice(payload: NoticePayload) {
  return api<{ notice: Notice }>('/notices', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function editNotice(id: string, payload: NoticePayload) {
  return api<{ notice: Notice }>(`/notices/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export async function deleteNotice(id: string) {
  return api<{ message: string }>(`/notices/${id}`, {
    method: 'DELETE',
  });
}

export async function reorderNotices(orderedIds: string[]) {
  return api<{ message: string }>('/notices/reorder', {
    method: 'PUT',
    body: JSON.stringify({ orderedIds }),
  });
}
