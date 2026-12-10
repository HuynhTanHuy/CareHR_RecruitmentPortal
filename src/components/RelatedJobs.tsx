import { AppstoreOutlined } from '@ant-design/icons'
import { Link } from '@tanstack/react-router'

import { MethodBadge } from '@/components/MethodBadge'
import { usePublicJobs } from '@/hooks/usePublicRecruitment'
import { jobHeadline } from '@/models/publicRecruitment'

export function RelatedJobs({ currentId }: { currentId: string }) {
  const { data } = usePublicJobs()
  const others = (data?.jobs ?? []).filter(
    (job) => job.batchPositionId !== currentId,
  )

  if (others.length === 0) return null

  return (
    <div className="side-card related-card">
      <h2>
        <AppstoreOutlined /> Danh mục Nghề liên quan
      </h2>
      <ul className="related-list">
        {others.map((job) => (
          <li key={job.batchPositionId}>
            <Link
              to="/jobs/$batchPositionId"
              params={{ batchPositionId: job.batchPositionId }}
            >
              {jobHeadline(job)}
            </Link>
            <span>
              <MethodBadge code={job.methodCode} /> {job.allocatedQuota} vị trí
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
