import { differenceInCalendarDays, formatISO, subDays } from 'date-fns';
import { AdvisoryWindow } from '@renewradar/shared';

type AdvisoryConfig = {
  advisoryOffsetDays?: number;
  notifications?: number[]; // days prior to end date
  noticePeriodDays?: number;
};

export interface RenewalTimelineInput {
  endDate: Date;
  config?: AdvisoryConfig;
}

export interface RenewalTimelineResult extends AdvisoryWindow {
  noticeDate?: Date;
  tDays: number;
}

const DEFAULT_NOTIFICATIONS = [120, 90, 60, 30, 14, 7, 1];

export const buildRenewalTimeline = ({
  endDate,
  config = {},
}: RenewalTimelineInput): RenewalTimelineResult => {
  const advisoryOffsetDays = config.advisoryOffsetDays ?? 90;
  const notifications = config.notifications ?? DEFAULT_NOTIFICATIONS;
  const advisoryDate = subDays(endDate, advisoryOffsetDays);

  const windows = notifications
    .map((days) => ({
      label: `T-${days}`,
      occursAt: subDays(endDate, days),
    }))
    .filter((entry) => entry.occursAt <= endDate);

  const noticeDate = config.noticePeriodDays
    ? subDays(endDate, config.noticePeriodDays)
    : undefined;

  return {
    targetDate: advisoryDate,
    windows,
    noticeDate,
    tDays: differenceInCalendarDays(endDate, new Date()),
  };
};

export const describeTimeline = (timeline: RenewalTimelineResult): string => {
  const summary = [`Advisory on ${formatISO(timeline.targetDate, { representation: 'date' })}`];
  if (timeline.noticeDate) {
    summary.push(`Vendor notice by ${formatISO(timeline.noticeDate, { representation: 'date' })}`);
  }
  summary.push(
    `Upcoming touchpoints: ${timeline.windows
      .map((window) => `${window.label} (${formatISO(window.occursAt, { representation: 'date' })})`)
      .join(', ')}`,
  );
  return summary.join(' | ');
};
