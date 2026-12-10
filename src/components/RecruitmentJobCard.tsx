import {
  ClockCircleOutlined,
  DollarOutlined,
  EnvironmentOutlined,
  HomeOutlined,
  ReadOutlined,
  TeamOutlined,
  UsergroupAddOutlined,
} from '@ant-design/icons'
import { Button } from 'antd'
import { Link, useNavigate } from '@tanstack/react-router'
import type { MouseEvent } from 'react'

import { JobAvatar } from '@/components/JobAvatar'
import { JobMetaItem } from '@/components/JobMeta'
import { MethodBadge } from '@/components/MethodBadge'
import { hasText } from '@/components/StateViews'
import {
  allowsPortalApplications,
  applyNowLabel,
  careerLevelLabel,
  jobHeadline,
  jobVtvlName,
  salaryDisplay,
  trackLabel,
  workArrangementDisplay,
  type PublicHospitalIntro,
  type PublicJobListItem,
} from '@/models/publicRecruitment'
import {
  formatPostedAgo,
  isRecentlyPosted,
  remainingDays,
  remainingLabel,
} from '@/utils/datetime'
import { NEW_JOB_DAYS } from '@/utils/jobs'

export function RecruitmentJobCard({
  job,
  hospital,
}: {
  job: PublicJobListItem
  hospital?: PublicHospitalIntro
}) {
  const navigate = useNavigate()
  const days = remainingDays(job.applicationDeadlineAt ?? job.postingEndAt)
  const posted = formatPostedAgo(job.publishedAt ?? job.postingStartAt)
  const isNew = isRecentlyPosted(job.publishedAt ?? job.postingStartAt, NEW_JOB_DAYS)
  const remaining = remainingLabel(days)
  const headline = jobHeadline(job)
  const vtvl = jobVtvlName(job)

  function openDetail() {
    void navigate({
      to: '/jobs/$batchPositionId',
      params: { batchPositionId: job.batchPositionId },
    })
  }

  function stopCardNav(event: MouseEvent) {
    event.stopPropagation()
  }

  return (
    <article className="job-card" onClick={openDetail}>
      <div className="job-card-main">
        <JobAvatar title={headline} />
        <div className="job-card-body">
          <div className="job-card-top">
            <h3>
              <Link
                to="/jobs/$batchPositionId"
                params={{ batchPositionId: job.batchPositionId }}
                onClick={stopCardNav}
              >
                {headline}
              </Link>
              <MethodBadge code={job.methodCode} />
              {isNew ? <span className="job-new">Mới</span> : null}
            </h3>
          </div>
          {hasText(hospital?.name) ? (
            <p className="job-hospital">{hospital.name}</p>
          ) : null}
          <ul className="job-meta">
            {hasText(vtvl) ? (
              <JobMetaItem icon={<TeamOutlined />}>
                {`Vị trí việc làm: ${vtvl}`}
              </JobMetaItem>
            ) : null}
            <JobMetaItem icon={<ReadOutlined />}>
              {careerLevelLabel(job.careerLevel)
                ? `Bậc nghề nghiệp: ${careerLevelLabel(job.careerLevel)}`
                : ''}
            </JobMetaItem>
            <JobMetaItem icon={<TeamOutlined />}>
              {trackLabel(job.track)
                ? `Đối tượng: ${trackLabel(job.track)}`
                : ''}
            </JobMetaItem>
            <JobMetaItem icon={<DollarOutlined />}>
              {salaryDisplay(job)}
            </JobMetaItem>
            <JobMetaItem icon={<EnvironmentOutlined />}>
              {hospital?.address}
            </JobMetaItem>
            <JobMetaItem icon={<ReadOutlined />}>
              {job.educationLevelName ?? job.educationLevel}
            </JobMetaItem>
            <JobMetaItem icon={<ClockCircleOutlined />}>
              {job.experienceYearsLabel}
            </JobMetaItem>
            <JobMetaItem icon={<TeamOutlined />}>
              {job.workTypeName ?? job.workType}
            </JobMetaItem>
            <JobMetaItem icon={<HomeOutlined />}>
              {workArrangementDisplay(job.workArrangement, job.workArrangementName)}
            </JobMetaItem>
            <JobMetaItem icon={<UsergroupAddOutlined />}>
              {`Tuyển ${job.allocatedQuota} người`}
            </JobMetaItem>
          </ul>
        </div>
      </div>
      <div className="job-card-actions">
        <div className="job-card-timing">
          {posted ? <span className="job-muted">{posted}</span> : null}
          {remaining ? (
            <span className={days != null && days < 0 ? 'job-deadline is-over' : 'job-deadline'}>
              {remaining}
            </span>
          ) : null}
        </div>
        {allowsPortalApplications(job.submissionMethodCodes) && !!(job.applicationDeadlineAt ?? job.postingEndAt) && Date.now() < new Date((job.applicationDeadlineAt ?? job.postingEndAt)!).getTime() ? <Link
          to="/jobs/$batchPositionId/apply"
          params={{ batchPositionId: job.batchPositionId }}
          onClick={stopCardNav}
        >
          <Button type="primary">{applyNowLabel(job.track)}</Button>
        </Link> : <Link to="/jobs/$batchPositionId" params={{ batchPositionId: job.batchPositionId }} onClick={stopCardNav}>
          <Button>Xem chi tiết</Button>
        </Link>}
      </div>
    </article>
  )
}
