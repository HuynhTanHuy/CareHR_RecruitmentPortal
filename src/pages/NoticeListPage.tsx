import { useNavigate, useSearch } from '@tanstack/react-router'
import { useEffect, useMemo, useState } from 'react'

import { RecruitmentBanner } from '@/components/RecruitmentBanner'
import { RecruitmentFilters } from '@/components/RecruitmentFilters'
import { RecruitmentJobList } from '@/components/RecruitmentJobList'
import { PageError, PageLoading, hasText } from '@/components/StateViews'
import { usePublicJobs } from '@/hooks/usePublicRecruitment'
import {
  filterJobs,
  parseCsvParam,
  toCsvParam,
} from '@/utils/jobs'
import {
  WORK_ARRANGEMENT_FILTER_OPTIONS,
  WORK_TYPE_FILTER_OPTIONS,
} from '@/models/publicRecruitment'
import { saveJobListSearch } from '@/utils/listSearchStorage'

export function NoticeListPage() {
  const { data, isLoading, isError, error, refetch } = usePublicJobs()
  const search = useSearch({ from: '/' })
  const navigate = useNavigate({ from: '/' })

  const jobs = data?.jobs ?? []
  const hospital = data?.hospital
  const hospitalAddress = hasText(hospital?.address) ? hospital.address : undefined

  const [keyword, setKeyword] = useState(search.q ?? '')
  const [searchLocation, setSearchLocation] = useState(search.location)

  useEffect(() => {
    setKeyword(search.q ?? '')
  }, [search.q])
  useEffect(() => {
    setSearchLocation(search.location)
  }, [search.location])

  const salaries = parseCsvParam(search.salaries)
  const experiences = parseCsvParam(search.experiences)
  const positions = parseCsvParam(search.positions)
  const workTypes = parseCsvParam(search.workTypes)
  const workModes = parseCsvParam(search.workModes)
  const page = search.page ?? 1

  const positionOptions = useMemo(() => {
    const seen = new Set<string>()
    const options: Array<{ value: string; label: string }> = []
    for (const job of jobs) {
      const value = job.positionId || job.positionName
      if (!value || seen.has(value)) continue
      seen.add(value)
      options.push({
        value,
        label: job.positionName || value,
      })
    }
    return options
  }, [jobs])
  const workTypeOptions = useMemo(
    () => [...WORK_TYPE_FILTER_OPTIONS],
    [],
  )
  const workModeOptions = useMemo(
    () => [...WORK_ARRANGEMENT_FILTER_OPTIONS],
    [],
  )
  const locationOptions = useMemo(
    () =>
      hospitalAddress
        ? [{ value: hospitalAddress, label: hospitalAddress }]
        : [],
    [hospitalAddress],
  )

  const filtered = useMemo(
    () =>
      filterJobs(
        jobs,
        {
          q: search.q,
          location: search.location,
          salaries,
          salaryFrom: search.salaryFrom,
          salaryTo: search.salaryTo,
          experiences,
          positions,
          workTypes,
          workModes,
        },
        hospitalAddress,
      ),
    [
      jobs,
      search.q,
      search.location,
      salaries,
      search.salaryFrom,
      search.salaryTo,
      experiences,
      positions,
      workTypes,
      workModes,
      hospitalAddress,
    ],
  )

  function patchSearch(next: {
    q?: string | undefined
    location?: string | undefined
    salaries?: string[]
    salaryFrom?: number | undefined
    salaryTo?: number | undefined
    experiences?: string[]
    positions?: string[]
    workTypes?: string[]
    workModes?: string[]
    page?: number
  }) {
    const nextSearch = {
      q: next.q !== undefined ? next.q || undefined : search.q,
      location:
        next.location !== undefined
          ? next.location || undefined
          : search.location,
      salaries:
        next.salaries !== undefined
          ? toCsvParam(next.salaries)
          : search.salaries,
      salaryFrom: 'salaryFrom' in next ? next.salaryFrom : search.salaryFrom,
      salaryTo: 'salaryTo' in next ? next.salaryTo : search.salaryTo,
      experiences:
        next.experiences !== undefined
          ? toCsvParam(next.experiences)
          : search.experiences,
      positions:
        next.positions !== undefined
          ? toCsvParam(next.positions)
          : search.positions,
      workTypes:
        next.workTypes !== undefined
          ? toCsvParam(next.workTypes)
          : search.workTypes,
      workModes:
        next.workModes !== undefined
          ? toCsvParam(next.workModes)
          : search.workModes,
      page: next.page && next.page > 1 ? next.page : undefined,
    }
    saveJobListSearch(nextSearch)
    void navigate({
      search: nextSearch,
      replace: true,
    })
  }

  function clearFilters() {
    setKeyword('')
    setSearchLocation(undefined)
    saveJobListSearch({})
    void navigate({ search: {}, replace: true })
  }

  if (isLoading) {
    return <PageLoading tip="Đang tải tin tuyển dụng..." />
  }

  if (isError) {
    return (
      <PageError
        error={error}
        fallback="Không tải được danh sách tin tuyển dụng."
        onRetry={() => {
          void refetch()
        }}
      />
    )
  }

  return (
    <div className="page-width list-page">
      <RecruitmentBanner
        hospitalName={hospital?.name}
        keyword={keyword}
        location={searchLocation}
        locationOptions={locationOptions.map((item) => item.value)}
        onKeywordChange={setKeyword}
        onLocationChange={setSearchLocation}
        onSearch={() =>
          patchSearch({
            q: keyword.trim(),
            location: searchLocation,
            page: 1,
          })
        }
      />
      <div className="jobs-layout">
        <RecruitmentFilters
          showSalary
          showExperience
          positionOptions={positionOptions}
          workTypeOptions={workTypeOptions}
          workModeOptions={workModeOptions}
          locationOptions={locationOptions}
          salaries={salaries}
          salaryFrom={search.salaryFrom}
          salaryTo={search.salaryTo}
          experiences={experiences}
          positions={positions}
          workTypes={workTypes}
          workModes={workModes}
          location={search.location}
          onSalariesChange={(next) => patchSearch({ salaries: next, page: 1 })}
          onSalaryRangeChange={(from, to) =>
            patchSearch({ salaryFrom: from, salaryTo: to, page: 1 })
          }
          onExperiencesChange={(next) =>
            patchSearch({ experiences: next, page: 1 })
          }
          onPositionsChange={(next) =>
            patchSearch({ positions: next, page: 1 })
          }
          onWorkTypesChange={(next) =>
            patchSearch({ workTypes: next, page: 1 })
          }
          onWorkModesChange={(next) =>
            patchSearch({ workModes: next, page: 1 })
          }
          onLocationChange={(next) => {
            setSearchLocation(next)
            patchSearch({ location: next, page: 1 })
          }}
          onClear={clearFilters}
        />
        <RecruitmentJobList
          jobs={filtered}
          totalUnfiltered={jobs.length}
          hospital={hospital}
          page={page}
          onPageChange={(next) => patchSearch({ page: next })}
        />
      </div>
    </div>
  )
}
