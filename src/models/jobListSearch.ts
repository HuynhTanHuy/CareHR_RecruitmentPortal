export interface JobListSearch {
  q?: string
  location?: string
  salaries?: string
  salaryFrom?: number
  salaryTo?: number
  experiences?: string
  positions?: string
  workTypes?: string
  workModes?: string
  page?: number
}

function toPage(value: unknown): number | undefined {
  const n = typeof value === 'number' ? value : Number(value)
  if (!Number.isInteger(n) || n < 2) return undefined
  return n
}

function toMoney(value: unknown): number | undefined {
  const n = typeof value === 'number' ? value : Number(value)
  if (!Number.isFinite(n) || n < 0) return undefined
  return n
}

export function parseJobListSearch(
  search: Record<string, unknown>,
): JobListSearch {
  return {
    q: typeof search.q === 'string' && search.q.trim() ? search.q : undefined,
    location:
      typeof search.location === 'string' && search.location.trim()
        ? search.location
        : undefined,
    salaries:
      typeof search.salaries === 'string' && search.salaries.trim()
        ? search.salaries
        : undefined,
    salaryFrom: toMoney(search.salaryFrom),
    salaryTo: toMoney(search.salaryTo),
    experiences:
      typeof search.experiences === 'string' && search.experiences.trim()
        ? search.experiences
        : undefined,
    positions:
      typeof search.positions === 'string' && search.positions.trim()
        ? search.positions
        : undefined,
    workTypes:
      typeof search.workTypes === 'string' && search.workTypes.trim()
        ? search.workTypes
        : undefined,
    workModes:
      typeof search.workModes === 'string' && search.workModes.trim()
        ? search.workModes
        : undefined,
    page: toPage(search.page),
  }
}
