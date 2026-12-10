import { Pagination, Select } from 'antd'
import { useEffect, useMemo, useState } from 'react'

import { RecruitmentJobCard } from '@/components/RecruitmentJobCard'
import { PageEmpty } from '@/components/StateViews'
import type {
  PublicHospitalIntro,
  PublicJobListItem,
} from '@/models/publicRecruitment'
import { JOBS_PAGE_SIZE } from '@/utils/jobs'

export function RecruitmentJobList({
  jobs,
  totalUnfiltered,
  hospital,
  page,
  onPageChange,
}: {
  jobs: PublicJobListItem[]
  totalUnfiltered: number
  hospital?: PublicHospitalIntro
  page: number
  onPageChange: (page: number) => void
}) {
  const [safePage, setSafePage] = useState(page)

  useEffect(() => {
    setSafePage(page)
  }, [page])

  const maxPage = Math.max(1, Math.ceil(jobs.length / JOBS_PAGE_SIZE))
  const currentPage = Math.min(safePage, maxPage)

  const paged = useMemo(() => {
    const start = (currentPage - 1) * JOBS_PAGE_SIZE
    return jobs.slice(start, start + JOBS_PAGE_SIZE)
  }, [jobs, currentPage])

  if (totalUnfiltered === 0) {
    return (
      <PageEmpty description="Hiện không có vị trí tuyển dụng nào đang nhận hồ sơ." />
    )
  }

  if (jobs.length === 0) {
    return (
      <PageEmpty description="Không có vị trí phù hợp với điều kiện đã chọn." />
    )
  }

  return (
    <div>
      <div className="job-list-toolbar">
        <p className="job-count">
          Hiện tại đang tuyển <strong>{jobs.length}</strong> vị trí
        </p>
        <label className="job-sort">
          Sắp xếp theo:
          <Select
            value="newest"
            options={[{ value: 'newest', label: 'Mới nhất' }]}
            popupMatchSelectWidth={false}
          />
        </label>
      </div>
      <div className="job-list">
        {paged.map((job) => (
          <RecruitmentJobCard
            key={job.batchPositionId}
            job={job}
            hospital={hospital}
          />
        ))}
      </div>
      {jobs.length > JOBS_PAGE_SIZE ? (
        <div className="job-pagination">
          <Pagination
            current={currentPage}
            pageSize={JOBS_PAGE_SIZE}
            total={jobs.length}
            onChange={(next) => {
              setSafePage(next)
              onPageChange(next)
            }}
            showSizeChanger={false}
          />
        </div>
      ) : null}
    </div>
  )
}
