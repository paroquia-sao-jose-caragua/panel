import { api } from '../utils/api';

export interface DailyVisitCount {
  date: string;
  count: number;
  uniqueCount: number;
  totalCount: number;
  pageViews: number;
}

export interface TopEntryPath {
  path: string;
  count: number;
}

export interface DeviceBreakdown {
  mobile: number;
  desktop: number;
  tablet: number;
}

export interface SiteVisitStats {
  todayCount: number;
  last7DaysCount: number;
  currentMonthCount: number;
  totalCount: number;
  todayAccessCount: number;
  last7DaysAccessCount: number;
  currentMonthAccessCount: number;
  totalAccessCount: number;
  todayPageViews: number;
  last7DaysPageViews: number;
  currentMonthPageViews: number;
  totalPageViews: number;
  periodDays: number;
  periodUniqueCount?: number;
  periodAccessCount?: number;
  periodPageViews?: number;
  previousUniqueCount?: number;
  previousAccessCount?: number;
  previousPageViews?: number;
  dailySeries: DailyVisitCount[];
  deviceBreakdown: DeviceBreakdown;
  topPaths: TopEntryPath[];
}

export type SiteVisitPeriod = 'today' | 'yesterday' | '7d' | '14d' | '30d';

export type SiteVisitStatsFilter =
  | { period: SiteVisitPeriod }
  | { date: string };

export async function getSiteVisitStats(
  filter: SiteVisitStatsFilter | SiteVisitPeriod | number = '30d'
) {
  let query: string;
  if (typeof filter === 'number') {
    query = `days=${filter}`;
  } else if (typeof filter === 'string') {
    query = `period=${filter}`;
  } else if ('date' in filter) {
    query = `date=${encodeURIComponent(filter.date)}`;
  } else {
    query = `period=${filter.period}`;
  }
  return api<{ stats: SiteVisitStats }>(`/site-visits/stats?${query}`);
}
