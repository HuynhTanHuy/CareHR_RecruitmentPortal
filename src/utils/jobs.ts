import { hasText } from '@/components/StateViews'
import {
  hasNumericSalary,
  type PublicJobListItem,
} from '@/models/publicRecruitment'

export const NEW_JOB_DAYS = 7
export const JOBS_PAGE_SIZE = 8
export const MILLION = 1_000_000

export const SALARY_FILTER_OPTIONS = [
  { value: 'under10', label: 'Dưới 10 triệu' },
  { value: '10-15', label: '10 - 15 triệu' },
  { value: '15-20', label: '15 - 20 triệu' },
  { value: '20-30', label: '20 - 30 triệu' },
  { value: 'over30', label: 'Trên 30 triệu' },
  { value: 'negotiable', label: 'Thỏa thuận' },
] as const

export const EXPERIENCE_FILTER_OPTIONS = [
  { value: 'none', label: 'Không yêu cầu' },
  { value: 'lt1', label: 'Dưới 1 năm' },
  { value: '1-2', label: '1 - 2 năm' },
  { value: '2-3', label: '2 - 3 năm' },
  { value: '3-5', label: '3 - 5 năm' },
  { value: 'over5', label: 'Trên 5 năm' },
] as const

const SALARY_BUCKETS: Record<string, { min: number; max: number }> = {
  under10: { min: 0, max: 10 * MILLION - 1 },
  '10-15': { min: 10 * MILLION, max: 15 * MILLION },
  '15-20': { min: 15 * MILLION, max: 20 * MILLION },
  '20-30': { min: 20 * MILLION, max: 30 * MILLION },
  over30: { min: 30 * MILLION + 1, max: Number.POSITIVE_INFINITY },
}

const EXPERIENCE_BUCKETS: Record<string, { min: number; max: number }> = {
  lt1: { min: 0, max: 1 },
  '1-2': { min: 1, max: 2 },
  '2-3': { min: 2, max: 3 },
  '3-5': { min: 3, max: 5 },
  over5: { min: 5, max: Number.POSITIVE_INFINITY },
}

const AVATAR_COLORS = [
  { bg: '#dcfce7', fg: '#15803d' },
  { bg: '#fef3c7', fg: '#b45309' },
  { bg: '#dbeafe', fg: '#1d4ed8' },
  { bg: '#fce7f3', fg: '#be185d' },
  { bg: '#e0e7ff', fg: '#4338ca' },
]

export function avatarLetter(title: string): string {
  const trimmed = title.trim()
  return trimmed ? trimmed.slice(0, 1).toUpperCase() : '?'
}

export function avatarColor(title: string): { bg: string; fg: string } {
  let hash = 0
  for (const char of title) {
    hash = (hash + char.charCodeAt(0)) % AVATAR_COLORS.length
  }
  return AVATAR_COLORS[hash] ?? AVATAR_COLORS[0]
}

export function splitLines(value?: string | null): string[] {
  if (!hasText(value)) return []
  return value
    .split(/\n+/)
    .map((item) => item.replace(/^[-•]\s*/, '').trim())
    .filter(Boolean)
}

export interface JobListFilters {
  q?: string
  location?: string
  salaries: string[]
  salaryFrom?: number
  salaryTo?: number
  experiences: string[]
  positions: string[]
  workTypes: string[]
  workModes: string[]
}

export function parseCsvParam(value?: string): string[] {
  if (!value?.trim()) return []
  return value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)
}

export function toCsvParam(values: string[]): string | undefined {
  return values.length > 0 ? values.join(',') : undefined
}

function salaryBounds(job: PublicJobListItem): { min: number; max: number } | null {
  if (!hasNumericSalary(job)) return null
  const min = job.salaryMin ?? job.salaryMax ?? 0
  const max = job.salaryMax ?? job.salaryMin ?? 0
  return { min, max }
}

function rangesOverlap(
  aMin: number,
  aMax: number,
  bMin: number,
  bMax: number,
): boolean {
  return aMin <= bMax && aMax >= bMin
}

function matchesSalary(job: PublicJobListItem, filters: JobListFilters): boolean {
  const numeric = salaryBounds(job)
  const buckets = filters.salaries
  if (buckets.length > 0) {
    const matchBucket = buckets.some((key) => {
      if (key === 'negotiable') return job.salaryNegotiable === true
      if (job.salaryNegotiable === true) return false
      const bucket = SALARY_BUCKETS[key]
      if (!bucket || numeric == null) return false
      const max = bucket.max === Number.POSITIVE_INFINITY ? numeric.max : bucket.max
      return rangesOverlap(numeric.min, numeric.max, bucket.min, max)
    })
    if (!matchBucket) return false
  }

  if (filters.salaryFrom != null || filters.salaryTo != null) {
    if (numeric == null) return false
    const from = (filters.salaryFrom ?? 0) * MILLION
    const to = (filters.salaryTo ?? Number.POSITIVE_INFINITY / MILLION) * MILLION
    if (!rangesOverlap(numeric.min, numeric.max, from, to)) return false
  }
  return true
}

function matchesExperience(job: PublicJobListItem, selected: string[]): boolean {
  if (selected.length === 0) return true
  return selected.some((key) => {
    if (key === 'none') {
      return job.experienceType === 'NotRequired' || Boolean(job.experienceNoRequirement)
    }
    if (job.experienceType === 'NotRequired' || job.experienceNoRequirement) {
      return false
    }
    if (job.experienceType === 'UnspecifiedYears') return false
    const bucket = EXPERIENCE_BUCKETS[key]
    if (!bucket) return false
    const min = job.experienceYearsMin
    const max = job.experienceYearsMax
    if (min == null && max == null) return false
    const jobMin = min ?? max ?? 0
    const jobMax = max ?? min ?? 0
    const bucketMax =
      bucket.max === Number.POSITIVE_INFINITY ? jobMax : bucket.max
    if (key === 'lt1') {
      return jobMax <= 1 && jobMin < 1
    }
    return rangesOverlap(jobMin, jobMax, bucket.min, bucketMax)
  })
}

export function filterJobs(
  jobs: PublicJobListItem[],
  filters: JobListFilters,
  hospitalAddress?: string | null,
): PublicJobListItem[] {
  const q = filters.q?.trim().toLowerCase() ?? ''
  const location = filters.location?.trim().toLowerCase() ?? ''
  const address = hospitalAddress?.trim().toLowerCase() ?? ''

  return jobs.filter((job) => {
    if (
      q
      && !`${job.positionName ?? ''} ${job.positionTitle}`.toLowerCase().includes(q)
    )
      return false
    if (location && address !== location) return false
    if (!matchesSalary(job, filters)) return false
    if (!matchesExperience(job, filters.experiences)) return false
    if (filters.positions.length > 0) {
      const positionKey = job.positionId || job.positionName
      if (!positionKey || !filters.positions.includes(positionKey)) {
        return false
      }
    }
    if (filters.workTypes.length > 0) {
      if (!job.workType || !filters.workTypes.includes(job.workType)) {
        return false
      }
    }
    if (filters.workModes.length > 0) {
      if (
        !job.workArrangement
        || !filters.workModes.includes(job.workArrangement)
      ) {
        return false
      }
    }
    return true
  })
}

export function uniqueStrings(values: Array<string | null | undefined>): string[] {
  return [
    ...new Set(
      values
        .map((value) => value?.trim())
        .filter((value): value is string => Boolean(value)),
    ),
  ]
}

export function jobHasExperienceData(job: PublicJobListItem): boolean {
  return (
    Boolean(job.experienceType)
    || Boolean(job.experienceNoRequirement)
    || job.experienceYearsMin != null
    || job.experienceYearsMax != null
  )
}
