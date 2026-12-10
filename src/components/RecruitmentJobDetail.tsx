import {
  ArrowLeftOutlined,
  CalendarOutlined,
  ClockCircleOutlined,
  DollarOutlined,
  EnvironmentOutlined,
  FileTextOutlined,
  HomeOutlined,
  IdcardOutlined,
  ReadOutlined,
  TeamOutlined,
  UserOutlined,
  UsergroupAddOutlined,
} from '@ant-design/icons'
import { Button } from 'antd'
import { Link } from '@tanstack/react-router'
import type { ReactNode } from 'react'

import { JobAvatar } from '@/components/JobAvatar'
import { JobMetaItem } from '@/components/JobMeta'
import { MethodBadge } from '@/components/MethodBadge'
import { RelatedJobs } from '@/components/RelatedJobs'
import { hasText, TextBlock } from '@/components/StateViews'
import {
  allowsPortalApplications,
  applyNowLabel,
  careerLevelLabel,
  foreignLanguageExamLines,
  foreignLanguageRequirementLines,
  isOfficialTrack,
  jobHeadline,
  jobVtvlName,
  MAU_01_GUIDE,
  recruitmentMethodDisplay,
  recruitmentSelectionTerm,
  salaryDisplay,
  trackLabel,
  workArrangementDisplay,
  type PublicJobDetail,
  type PublicNoticePositionRequirement,
} from '@/models/publicRecruitment'
import {
  formatDisplayDate,
  formatPostedAgo,
  remainingDays,
  remainingLabel,
} from '@/utils/datetime'
import { splitLines } from '@/utils/jobs'
import { loadJobListSearch } from '@/utils/listSearchStorage'

function Fieldset({
  icon,
  title,
  children,
  empty,
}: {
  icon: ReactNode
  title: string
  children?: ReactNode
  empty?: boolean
}) {
  if (empty) return null
  return (
    <section className="jd-fieldset">
      <h2>
        <span className="jd-fieldset-icon">{icon}</span>
        {title}
      </h2>
      {children}
    </section>
  )
}

function BulletList({ items }: { items: string[] }) {
  if (items.length === 0) return null
  return (
    <ul className="jd-bullets">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  )
}

function requirementItems(
  req?: PublicNoticePositionRequirement | null,
): string[] {
  if (!req) return []
  return [
    ...splitLines(req.education),
    ...splitLines(req.certificates),
    ...splitLines(req.experience),
    ...(req.professionalCompetencies ?? []).filter((item) => hasText(item)),
    ...(req.managementCompetencies ?? []).filter((item) => hasText(item)),
    ...splitLines(req.otherRequirements),
  ]
}

function InfoBlock({
  icon,
  label,
  value,
}: {
  icon: ReactNode
  label: string
  value?: string | null
}) {
  if (!hasText(value)) return null
  return (
    <div className="info-block">
      <span className="info-block-icon">{icon}</span>
      <div>
        <span>{label}</span>
        <strong>{value}</strong>
      </div>
    </div>
  )
}

function LocationMap({ address }: { address: string }) {
  const src = `https://maps.google.com/maps?q=${encodeURIComponent(address)}&output=embed`
  return (
    <div className="location-map">
      <iframe
        title="Bản đồ địa điểm làm việc"
        src={src}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
      />
    </div>
  )
}

export function RecruitmentJobDetail({ job }: { job: PublicJobDetail }) {
  const hospital = job.hospital
  const selectionTerm = recruitmentSelectionTerm(job.methodCode)
  const deadline = job.applicationDeadlineAt ?? job.postingEndAt
  const days = remainingDays(deadline)
  const remaining = remainingLabel(days)
  const posted = formatPostedAgo(job.publishedAt ?? job.postingStartAt)
  const req = job.requirements
  const requirementLines = requirementItems(req)
  const descriptionLines = splitLines(job.jobDescription)
  const benefitLines = splitLines(job.benefits)
  const languageReqLines = foreignLanguageRequirementLines(
    job.foreignLanguage,
    req?.education,
  )
  const examLines = foreignLanguageExamLines(job.foreignLanguage)
  const dossier = hasText(job.documentChecklist)
    ? job.documentChecklist
    : isOfficialTrack(job.track)
      ? MAU_01_GUIDE
      : ''
  const expired = !!deadline && Date.now() >= new Date(deadline).getTime()
  const canApplyOnline = allowsPortalApplications(job.submissionMethodCodes) && !!deadline && !Number.isNaN(new Date(deadline).getTime())
  const submissionMethods = new Set((job.submissionMethodCodes ?? '').split(',').map((code) => code.trim().toLowerCase()).filter(Boolean))
  const address = hospital?.address
  const hasAddress = hasText(address)
  const hasHospital = hasText(hospital?.name) || hasAddress
  const headline = jobHeadline(job)
  const vtvl = jobVtvlName(job)
  const cta = applyNowLabel(job.track)
  const methodName = recruitmentMethodDisplay(job.methodCode)
  const submissionLabels = (job.submissionMethodCodes ?? '')
    .split(',')
    .map((code) => code.trim())
    .filter(Boolean)
    .map((code) => (({
      Onsite: 'Trực tiếp',
      Email: 'Email',
      Portal: 'Cổng tuyển dụng',
      Other: 'Phương thức điện tử khác',
      Online: 'Trực tuyến / email',
      Postal: 'Bưu chính',
    } as Record<string, string>)[code] ?? code))
  const notificationLabels = (job.notificationChannelCodes ?? '')
    .split(',')
    .map((code) => code.trim())
    .filter(Boolean)
    .map((code) => (({ SMS: 'SMS', Email: 'Email', Other: 'Phương thức điện tử khác' } as Record<string, string>)[code] ?? code))
  const hasRegisterInfo = !!(
    notificationLabels.length
    || submissionLabels.length
    || (submissionMethods.has('onsite') && job.receiveLocation)
    || (submissionMethods.has('email') && job.receivingEmail)
    || (submissionMethods.has('portal') && job.receivingPortalUrl)
    || (submissionMethods.has('online') && job.onlineReceiveInfo)
    || (submissionMethods.has('postal') && job.postalAddress)
    || (submissionMethods.has('other') && job.otherSubmissionNote)
    || job.submissionGuide
    || dossier
  )
  const hasFormContent = !!(job.selectionForm || job.selectionContent || examLines.length)
  const hasSchedule = !!(job.selectionTime || job.selectionLocation)
  const hasContact = !!(
    job.contactDepartment
    || job.contactName
    || job.contactPhone
    || job.contactEmail
  )
  const roman = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII']
  let sectionNo = 0
  const numbered = (title: string) => `${roman[sectionNo++]}. ${title}`

  return (
    <div className="page-width detail-page">
      <nav className="breadcrumb">
        <Link to="/" search={loadJobListSearch()}>
          <ArrowLeftOutlined /> Tin tuyển dụng
        </Link>
      </nav>

      <div className="detail-grid">
        <div className="detail-main">
          <header className="detail-hero">
            <div className="detail-hero-top">
              <JobAvatar title={headline} />
              <div className="detail-hero-copy">
                <h1>
                  {headline} <MethodBadge code={job.methodCode} />
                </h1>
                {hasText(hospital?.name) ? <p>{hospital.name}</p> : null}
              </div>
              <div className="detail-hero-timing">
                {posted ? <span className="job-muted">{posted}</span> : null}
                {remaining ? (
                  <span
                    className={
                      expired ? 'job-deadline is-over' : 'job-deadline'
                    }
                  >
                    {remaining}
                  </span>
                ) : null}
              </div>
            </div>
            <ul className="job-meta detail-meta">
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
              <JobMetaItem icon={<IdcardOutlined />}>
                {trackLabel(job.track)
                  ? `Đối tượng: ${trackLabel(job.track)}`
                  : ''}
              </JobMetaItem>
              <JobMetaItem icon={<FileTextOutlined />}>
                {methodName}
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
            <div className="detail-hero-actions">
              {expired ? (
                <Button type="primary" size="large" disabled>
                  Hết hạn ứng tuyển
                </Button>
              ) : !canApplyOnline ? (
                <Button size="large" disabled>{allowsPortalApplications(job.submissionMethodCodes) ? 'Chưa có hạn đăng ký' : 'Nộp theo hướng dẫn'}</Button>
              ) : (
                <Link
                  to="/jobs/$batchPositionId/apply"
                  params={{ batchPositionId: job.batchPositionId }}
                >
                  <Button type="primary" size="large">
                    {cta}
                  </Button>
                </Link>
              )}
            </div>
          </header>

          <Fieldset
            icon={<UserOutlined />}
            title={requirementLines.length || languageReqLines.length ? numbered('Tiêu chuẩn và điều kiện dự tuyển') : ''}
            empty={requirementLines.length === 0 && languageReqLines.length === 0}
          >
            <BulletList items={requirementLines} />
            {languageReqLines.map((line) => (
              <p key={line} style={{ whiteSpace: 'pre-wrap' }}>{line}</p>
            ))}
          </Fieldset>

          <Fieldset
            icon={<FileTextOutlined />}
            title={hasText(job.jobDescription) || hasText(job.benefits) || hasText(job.workingTime) || hasText(job.publicContent) || hasHospital ? numbered('Thông tin công việc') : ''}
            empty={!hasText(job.jobDescription) && !hasText(job.benefits) && !hasText(job.workingTime) && !hasText(job.publicContent) && !hasHospital}
          >
            {hasText(job.jobDescription) ? (
              descriptionLines.length > 1 ? (
                <BulletList items={descriptionLines} />
              ) : (
                <TextBlock value={job.jobDescription ?? ''} />
              )
            ) : null}
            {hasText(job.workingTime) ? <TextBlock value={job.workingTime ?? ''} /> : null}
            {hasText(job.benefits) ? (
              benefitLines.length > 1 ? (
                <BulletList items={benefitLines} />
              ) : (
                <TextBlock value={job.benefits ?? ''} />
              )
            ) : null}
            {hasHospital ? (
              <>
                {hasText(hospital?.name) ? <p className="location-name">{hospital.name}</p> : null}
                {hasText(address) ? <p className="location-address">{address}</p> : null}
                {hasText(address) ? <LocationMap address={address} /> : null}
              </>
            ) : null}
            {hasText(job.publicContent) ? <TextBlock value={job.publicContent} /> : null}
          </Fieldset>

          <Fieldset
            icon={<FileTextOutlined />}
            title={hasRegisterInfo ? numbered('Thời hạn và phương thức đăng ký dự tuyển') : ''}
            empty={!hasRegisterInfo}
          >
            {submissionLabels.length > 0 && <p>Phương thức đăng ký: {submissionLabels.join(', ')}</p>}
            {submissionMethods.has('onsite') && job.receiveLocation && <p style={{ whiteSpace: 'pre-wrap' }}>Địa chỉ tiếp nhận: {job.receiveLocation}</p>}
            {submissionMethods.has('email') && job.receivingEmail && <p>Email tiếp nhận: {job.receivingEmail}</p>}
            {submissionMethods.has('portal') && job.receivingPortalUrl && <p>Cổng tuyển dụng: {job.receivingPortalUrl}</p>}
            {submissionMethods.has('online') && job.onlineReceiveInfo && <p style={{ whiteSpace: 'pre-wrap' }}>Tiếp nhận trực tuyến: {job.onlineReceiveInfo}</p>}
            {submissionMethods.has('postal') && job.postalAddress && <p style={{ whiteSpace: 'pre-wrap' }}>Địa chỉ bưu chính: {job.postalAddress}</p>}
            {submissionMethods.has('other') && job.otherSubmissionNote && <p style={{ whiteSpace: 'pre-wrap' }}>Phương thức khác: {job.otherSubmissionNote}</p>}
            {job.submissionGuide && <p style={{ whiteSpace: 'pre-wrap' }}>Hướng dẫn đăng ký: {job.submissionGuide}</p>}
            {dossier && <p style={{ whiteSpace: 'pre-wrap' }}>Thành phần hồ sơ: {dossier}</p>}
            {notificationLabels.length > 0 && <p>Phương thức thông báo: {notificationLabels.join(', ')}</p>}
          </Fieldset>

          <Fieldset
            icon={<FileTextOutlined />}
            title={hasFormContent ? numbered(`Hình thức và nội dung ${selectionTerm}`) : ''}
            empty={!hasFormContent}
          >
            {job.selectionForm && <p style={{ whiteSpace: 'pre-wrap' }}>Hình thức {selectionTerm}: {job.selectionForm}</p>}
            {job.selectionContent && <p style={{ whiteSpace: 'pre-wrap' }}>Nội dung {selectionTerm}: {job.selectionContent}</p>}
            {examLines.map((line) => (
              <p key={line} style={{ whiteSpace: 'pre-wrap' }}>{line}</p>
            ))}
          </Fieldset>

          <Fieldset
            icon={<ClockCircleOutlined />}
            title={hasSchedule ? numbered('Thời gian và địa điểm tổ chức') : ''}
            empty={!hasSchedule}
          >
            {job.selectionTime && <p style={{ whiteSpace: 'pre-wrap' }}>Thời gian {selectionTerm}: {job.selectionTime}</p>}
            {job.selectionLocation && <p style={{ whiteSpace: 'pre-wrap' }}>Địa điểm {selectionTerm}: {job.selectionLocation}</p>}
          </Fieldset>

          <Fieldset
            icon={<UserOutlined />}
            title={hasContact ? numbered('Thông tin liên hệ') : ''}
            empty={!hasContact}
          >
            {job.contactDepartment && <p>Bộ phận tiếp nhận: {job.contactDepartment}</p>}
            {job.contactName && <p>Người liên hệ: {job.contactName}</p>}
            {job.contactPhone && <p>Điện thoại liên hệ: {job.contactPhone}</p>}
            {job.contactEmail && <p>Email liên hệ: {job.contactEmail}</p>}
          </Fieldset>
        </div>

        <aside className="detail-side">
          <div className="side-card apply-card">
            <div className="side-deadline-row">
              <span className="side-deadline-icon">
                <CalendarOutlined />
              </span>
              <div>
                {deadline ? (
                  <p className="side-deadline">
                    Hạn nộp hồ sơ
                    <strong>{formatDisplayDate(deadline)}</strong>
                  </p>
                ) : (
                  <p className="side-deadline">Hạn nộp hồ sơ chưa công bố</p>
                )}
                {remaining ? (
                  <p
                    className={
                      expired ? 'job-deadline is-over' : 'job-deadline'
                    }
                  >
                    {remaining}
                  </p>
                ) : null}
              </div>
            </div>
            {expired ? (
              <Button type="primary" size="large" disabled block>
                Hết hạn ứng tuyển
              </Button>
            ) : !canApplyOnline ? (
              <Button size="large" disabled block>{allowsPortalApplications(job.submissionMethodCodes) ? 'Chưa có hạn đăng ký' : 'Nộp theo hướng dẫn'}</Button>
            ) : (
              <Link
                to="/jobs/$batchPositionId/apply"
                params={{ batchPositionId: job.batchPositionId }}
              >
                <Button type="primary" size="large" block>
                  {cta}
                </Button>
              </Link>
            )}
          </div>

          <div className="side-card">
            <h2>Thông tin chung</h2>
            <InfoBlock
              icon={<UserOutlined />}
              label="Chức vụ"
              value={job.positionName}
            />
            <InfoBlock
              icon={<TeamOutlined />}
              label="Vị trí việc làm"
              value={vtvl}
            />
            <InfoBlock
              icon={<ReadOutlined />}
              label="Bậc nghề nghiệp"
              value={careerLevelLabel(job.careerLevel)}
            />
            <InfoBlock
              icon={<IdcardOutlined />}
              label="Đối tượng tuyển dụng"
              value={trackLabel(job.track)}
            />
            <InfoBlock
              icon={<FileTextOutlined />}
              label="Phương thức tuyển dụng"
              value={methodName}
            />
            <InfoBlock
              icon={<ReadOutlined />}
              label="Học vấn"
              value={job.educationLevelName ?? job.educationLevel}
            />
            <InfoBlock
              icon={<UsergroupAddOutlined />}
              label="Số lượng tuyển"
              value={`${job.allocatedQuota} người`}
            />
            <InfoBlock
              icon={<HomeOutlined />}
              label="Hình thức làm việc"
              value={workArrangementDisplay(job.workArrangement, job.workArrangementName)}
            />
            <InfoBlock
              icon={<TeamOutlined />}
              label="Loại hình làm việc"
              value={job.workTypeName ?? job.workType}
            />
          </div>

          <RelatedJobs currentId={job.batchPositionId} />
        </aside>
      </div>
    </div>
  )
}
