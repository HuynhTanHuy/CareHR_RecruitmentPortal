import dayjs from 'dayjs'
import viLocale from 'dayjs/locale/vi'
import relativeTime from 'dayjs/plugin/relativeTime'
import utc from 'dayjs/plugin/utc'

dayjs.locale(viLocale)
dayjs.extend(utc)
dayjs.extend(relativeTime)

const DISPLAY_TZ_OFFSET_MINUTES = 7 * 60
const DISPLAY_DATE = 'DD-MM-YYYY'
const DISPLAY_DATETIME = 'DD-MM-YYYY HH:mm'

function toDisplay(value: string | null | undefined) {
  if (!value) return null
  const parsed = dayjs(value)
  if (!parsed.isValid()) return null
  return parsed.utcOffset(DISPLAY_TZ_OFFSET_MINUTES)
}

export function formatDisplayDate(value: string | null | undefined): string {
  return toDisplay(value)?.format(DISPLAY_DATE) ?? ''
}

export function formatDisplayDateTime(value: string | null | undefined): string {
  return toDisplay(value)?.format(DISPLAY_DATETIME) ?? ''
}

export const DATE_PICKER_FORMAT = 'DD-MM-YYYY'

export function formatPostedAgo(value: string | null | undefined): string {
  const parsed = toDisplay(value)
  if (!parsed) return ''
  return parsed.fromNow()
}

export function remainingDays(value: string | null | undefined): number | null {
  const parsed = toDisplay(value)
  if (!parsed) return null
  const now = dayjs().utcOffset(DISPLAY_TZ_OFFSET_MINUTES)
  return parsed.startOf('day').diff(now.startOf('day'), 'day')
}

export function isRecentlyPosted(
  value: string | null | undefined,
  withinDays = 7,
): boolean {
  const parsed = toDisplay(value)
  if (!parsed) return false
  const now = dayjs().utcOffset(DISPLAY_TZ_OFFSET_MINUTES)
  const elapsed = now.startOf('day').diff(parsed.startOf('day'), 'day')
  return elapsed >= 0 && elapsed <= withinDays
}

export function remainingLabel(days: number | null): string {
  if (days == null) return ''
  if (days < 0) return 'Hết hạn'
  if (days === 0) return 'Hết hạn hôm nay'
  return `Còn ${days} ngày`
}
