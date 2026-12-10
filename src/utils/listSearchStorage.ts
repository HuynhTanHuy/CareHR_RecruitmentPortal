import type { JobListSearch } from '@/models/jobListSearch'
import { parseJobListSearch } from '@/models/jobListSearch'

const KEY = 'carehr-portal-job-list-search'

export function saveJobListSearch(search: JobListSearch): void {
  sessionStorage.setItem(KEY, JSON.stringify(search))
}

export function loadJobListSearch(): JobListSearch {
  try {
    const raw = sessionStorage.getItem(KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw) as Record<string, unknown>
    return parseJobListSearch(parsed)
  } catch {
    return {}
  }
}
