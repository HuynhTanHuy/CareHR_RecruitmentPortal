import {
  ClockCircleOutlined,
  DollarOutlined,
  EnvironmentOutlined,
  FileTextOutlined,
  HomeOutlined,
  ReadOutlined,
  TeamOutlined,
  UserOutlined,
  UsergroupAddOutlined,
} from '@ant-design/icons'

import { JobAvatar } from '@/components/JobAvatar'
import { JobMetaItem } from '@/components/JobMeta'
import { hasText } from '@/components/StateViews'
import {
  careerLevelLabel,
  jobHeadline,
  jobVtvlName,
  recruitmentMethodDisplay,
  salaryDisplay,
  trackLabel,
  workArrangementDisplay,
  type PublicJobDetail,
} from '@/models/publicRecruitment'

export function ApplyJobSummary({
  job,
}: {
  job: PublicJobDetail
}) {
  const hospital = job.hospital
  return (
    <aside className="apply-job-card">
      <h2>Thông tin tuyển dụng</h2>
      <div className="apply-job-title">
        <JobAvatar title={jobHeadline(job)} />
        <div>
          <strong>{jobHeadline(job)}</strong>
          {hasText(hospital?.name) ? <p>{hospital.name}</p> : null}
        </div>
      </div>
      <ul className="job-meta apply-job-meta">
        <JobMetaItem icon={<TeamOutlined />}>
          {jobVtvlName(job) ? `Vị trí việc làm: ${jobVtvlName(job)}` : ''}
        </JobMetaItem>
        <JobMetaItem icon={<ReadOutlined />}>
          {careerLevelLabel(job.careerLevel)
            ? `Bậc nghề nghiệp: ${careerLevelLabel(job.careerLevel)}`
            : ''}
        </JobMetaItem>
        <JobMetaItem icon={<UserOutlined />}>
          {trackLabel(job.track) ? `Đối tượng: ${trackLabel(job.track)}` : ''}
        </JobMetaItem>
        <JobMetaItem icon={<FileTextOutlined />}>
          {recruitmentMethodDisplay(job.methodCode)}
        </JobMetaItem>
        <JobMetaItem icon={<DollarOutlined />}>
          {salaryDisplay(job)}
        </JobMetaItem>
        <JobMetaItem icon={<EnvironmentOutlined />}>
          {hospital?.address}
        </JobMetaItem>
        <JobMetaItem icon={<ClockCircleOutlined />}>
          {job.experienceYearsLabel}
        </JobMetaItem>
        <JobMetaItem icon={<ReadOutlined />}>
          {job.educationLevelName ?? job.educationLevel}
        </JobMetaItem>
        <JobMetaItem icon={<HomeOutlined />}>
          {workArrangementDisplay(job.workArrangement, job.workArrangementName)}
        </JobMetaItem>
        <JobMetaItem icon={<TeamOutlined />}>
          {job.workTypeName ?? job.workType}
        </JobMetaItem>
        <JobMetaItem icon={<ClockCircleOutlined />}>
          {job.workingTime}
        </JobMetaItem>
        <JobMetaItem icon={<UsergroupAddOutlined />}>
          {`Tuyển ${job.allocatedQuota} người`}
        </JobMetaItem>
      </ul>
    </aside>
  )
}
