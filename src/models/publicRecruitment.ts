/** Khớp PublicRecruitmentDtos (API JSON camelCase). */

export interface ApiResult<T> {
  success: boolean
  message?: string
  errors?: string[]
  data?: T
}

export interface PublicHospitalIntro {
  name: string
  abbreviation?: string | null
  phoneNumber?: string | null
  email?: string | null
  address?: string | null
}

export interface PublicJobListItem {
  batchPositionId: string
  noticeId: string
  noticeCode?: string | null
  noticeTitle?: string | null
  positionTitle: string
  careerLevel?: string | null
  methodCode?: string | null
  track?: string | null
  allocatedQuota: number
  submissionMethodCodes?: string | null
  experience?: string | null
  publishedAt?: string | null
  postingStartAt?: string | null
  postingEndAt?: string | null
  applicationDeadlineAt?: string | null
  positionId?: string | null
  positionName?: string | null
  educationLevel?: string | null
  educationLevelName?: string | null
  experienceType?: string | null
  experienceYearsMin?: number | null
  experienceYearsMax?: number | null
  experienceNoRequirement?: boolean
  experienceYearsLabel?: string | null
  salaryMin?: number | null
  salaryMax?: number | null
  salaryNegotiable?: boolean | null
  workType?: string | null
  workTypeName?: string | null
  workArrangement?: string | null
  workArrangementName?: string | null
}

export interface PublicJobList {
  hospital: PublicHospitalIntro
  jobs: PublicJobListItem[]
}

export interface PublicNoticePositionRequirement {
  education?: string | null
  certificates?: string | null
  experience?: string | null
  professionalCompetencies: string[]
  managementCompetencies: string[]
  otherRequirements?: string | null
}

export interface PublicForeignLanguageConfiguration {
  requiresForeignLanguage?: boolean | null
  requiredForeignLanguage?: string | null
  requiredForeignLanguageLevel?: string | null
  acceptedForeignLanguageQualifications?: string | null
  hasForeignLanguageExam?: boolean | null
  foreignLanguageExamLanguage?: string | null
  foreignLanguageExamLevel?: string | null
  foreignLanguageExamForm?: string | null
  foreignLanguageExamDurationMinutes?: number | null
  foreignLanguageExamPassCriteria?: string | null
  foreignLanguageExamExemptionCriteria?: string | null
}

export interface PublicJobDetail {
  foreignLanguage?: PublicForeignLanguageConfiguration | null
  batchPositionId: string
  noticeId: string
  noticeCode?: string | null
  noticeTitle?: string | null
  positionTitle: string
  careerLevel?: string | null
  methodCode?: string | null
  track?: string | null
  allocatedQuota: number
  publishedAt?: string | null
  postingStartAt?: string | null
  postingEndAt?: string | null
  applicationDeadlineAt?: string | null
  publicContent?: string | null
  jobDescription?: string | null
  benefits?: string | null
  documentChecklist?: string | null
  submissionGuide?: string | null
  submissionMethodCodes?: string | null
  receiveLocation?: string | null
  postalAddress?: string | null
  onlineReceiveInfo?: string | null
  otherSubmissionNote?: string | null
  receivingEmail?: string | null
  receivingPortalUrl?: string | null
  selectionForm?: string | null
  selectionContent?: string | null
  selectionTime?: string | null
  selectionLocation?: string | null
  notificationChannelCodes?: string | null
  contactName?: string | null
  contactPhone?: string | null
  contactEmail?: string | null
  contactDepartment?: string | null
  hospital: PublicHospitalIntro
  requirements?: PublicNoticePositionRequirement | null
  positionId?: string | null
  positionName?: string | null
  educationLevel?: string | null
  educationLevelName?: string | null
  experienceType?: string | null
  experienceYearsMin?: number | null
  experienceYearsMax?: number | null
  experienceNoRequirement?: boolean
  experienceYearsLabel?: string | null
  salaryMin?: number | null
  salaryMax?: number | null
  salaryNegotiable?: boolean | null
  workType?: string | null
  workTypeName?: string | null
  workArrangement?: string | null
  workArrangementName?: string | null
  workingTime?: string | null
}

export interface PublicSubmitApplicationResult {
  trackingCode: string
  submittedAt: string
  positionTitle?: string | null
  hospitalName?: string | null
  methodCode?: string | null
  publicAccessToken: string
}

export interface PublicCatalogItem {
  id: string
  code?: string | null
  name: string
  groupName?: string | null
}

export interface PublicRecruitmentCatalogs {
  genders: PublicCatalogItem[]
  ethnics: PublicCatalogItem[]
  religions: PublicCatalogItem[]
  generalEducations: PublicCatalogItem[]
  qualifications: PublicCatalogItem[]
  educationTypes: PublicCatalogItem[]
  educationMajors: PublicCatalogItem[]
  educationPlaces: PublicCatalogItem[]
  healthClassifications: PublicCatalogItem[]
  recruitmentMethods: PublicCatalogItem[]
  priorityObjects: PublicCatalogItem[]
}

export interface PublicQualificationPayload {
  trainingInstitutionName?: string
  issuedAt?: string
  qualificationId?: string
  certificateNumber?: string
  majorName?: string
  industryName?: string
  educationTypeId?: string
  classification?: string
  isPrimaryForPosition?: boolean
}

export interface PublicWorkHistoryPayload {
  fromDate?: string
  toDate?: string
  organizationName?: string
}

export const SUBMISSION_METHOD_LABELS: Record<string, string> = {
  Onsite: 'Nộp trực tiếp tại bệnh viện',
  Postal: 'Nộp qua bưu chính',
  Online: 'Nộp trực tuyến / email',
  Other: 'Hình thức khác',
}

/** Nhãn MethodCode — cùng catalog admin (RecruitmentMethodCodes). */
export const RECRUITMENT_METHOD_LABELS: Record<string, string> = {
  Exam: 'Thi tuyển',
  Consideration: 'Xét tuyển',
  DirectAdmission: 'Tiếp nhận thẳng',
  ScreenInterview: 'Sàng lọc/Phỏng vấn',
  Other: 'Khác',
}

/** Nhãn Track — cùng catalog admin (RecruitmentTrackCodes). */
export const RECRUITMENT_TRACK_LABELS: Record<string, string> = {
  Official: 'Viên chức',
  Labor: 'Lao động',
}

export function methodLabel(code?: string | null): string {
  if (!code?.trim()) return ''
  return RECRUITMENT_METHOD_LABELS[code] ?? code
}

export function recruitmentMethodDisplay(code?: string | null): string {
  return methodLabel(code)
}

export function jobHeadline(job: {
  positionName?: string | null
  positionTitle?: string | null
}): string {
  return job.positionName?.trim() || job.positionTitle?.trim() || ''
}

export function jobVtvlName(job: { positionTitle?: string | null }): string {
  return job.positionTitle?.trim() || ''
}

export function isOfficialTrack(track?: string | null): boolean {
  return track?.trim().toLowerCase() === 'official'
}

export function applyNowLabel(track?: string | null): string {
  return isOfficialTrack(track) ? 'Đăng ký dự tuyển' : 'Ứng tuyển ngay'
}

export const MAU_01_GUIDE =
  'Phiếu đăng ký dự tuyển theo Mẫu số 01 ban hành kèm theo Nghị định số 259/2026/NĐ-CP.'

function sameDisplayValue(a?: string | null, b?: string | null): boolean {
  const left = a?.trim().toLowerCase() ?? ''
  const right = b?.trim().toLowerCase() ?? ''
  return !!left && left === right
}

export function foreignLanguageRequirementLines(
  f?: PublicForeignLanguageConfiguration | null,
  education?: string | null,
): string[] {
  if (!f || f.requiresForeignLanguage == null) return []
  if (f.requiresForeignLanguage === false) return ['Không yêu cầu trình độ ngoại ngữ']
  const required = [f.requiredForeignLanguage, f.requiredForeignLanguageLevel]
    .filter((x) => x?.trim())
    .join(' — ')
  const lines: string[] = []
  if (
    required
    && !sameDisplayValue(required, education)
    && !sameDisplayValue(f.requiredForeignLanguageLevel, education)
  ) {
    lines.push('Ngoại ngữ yêu cầu: ' + required)
  }
  if (f.acceptedForeignLanguageQualifications?.trim()) {
    lines.push(
      'Văn bằng, chứng chỉ đáp ứng: ' + f.acceptedForeignLanguageQualifications.trim(),
    )
  }
  return lines
}

export function foreignLanguageExamLines(
  f?: PublicForeignLanguageConfiguration | null,
): string[] {
  if (!f || f.hasForeignLanguageExam == null) return []
  if (f.hasForeignLanguageExam === false) return ['Không tổ chức thi ngoại ngữ']
  const lines: string[] = []
  if (
    f.foreignLanguageExamLanguage?.trim()
    && !sameDisplayValue(f.foreignLanguageExamLanguage, f.requiredForeignLanguage)
  ) {
    lines.push('Ngoại ngữ dự thi: ' + f.foreignLanguageExamLanguage.trim())
  }
  if (
    f.foreignLanguageExamLevel?.trim()
    && !sameDisplayValue(f.foreignLanguageExamLevel, f.requiredForeignLanguageLevel)
  ) {
    lines.push('Trình độ thi: ' + f.foreignLanguageExamLevel.trim())
  }
  if (f.foreignLanguageExamForm?.trim())
    lines.push('Hình thức thi: ' + f.foreignLanguageExamForm.trim())
  if (f.foreignLanguageExamDurationMinutes != null) {
    lines.push(`Thời gian làm bài: ${f.foreignLanguageExamDurationMinutes} phút`)
  }
  if (f.foreignLanguageExamPassCriteria?.trim()) {
    lines.push('Điều kiện đạt: ' + f.foreignLanguageExamPassCriteria.trim())
  }
  if (f.foreignLanguageExamExemptionCriteria?.trim()) {
    lines.push(
      'Điều kiện miễn thi: ' + f.foreignLanguageExamExemptionCriteria.trim(),
    )
  }
  return lines
}

export function workArrangementDisplay(
  code?: string | null,
  name?: string | null,
): string {
  const key = code?.trim()
  if (key && WORK_ARRANGEMENT_LABELS[key]) return WORK_ARRANGEMENT_LABELS[key]
  return name?.trim() || ''
}

export function recruitmentSelectionTerm(code?: string | null): string {
  switch (code?.trim().toLowerCase()) {
    case 'exam': return 'thi tuyển'
    case 'consideration': return 'xét tuyển'
    case 'directadmission': return 'tiếp nhận'
    default: return 'tuyển dụng'
  }
}

export function isDeclaredRecruitmentMethod(code?: string | null): boolean {
  return Boolean(methodLabel(code))
}

export function trackLabel(code?: string | null): string {
  if (!code?.trim()) return ''
  return RECRUITMENT_TRACK_LABELS[code] ?? code
}

export function careerLevelLabel(value?: string | null): string {
  if (!value?.trim()) return ''
  const trimmed = value.trim()
  return /^bậc\s/i.test(trimmed) ? trimmed : `Bậc ${trimmed}`
}

const MILLION = 1_000_000

export function hasNumericSalary(job: {
  salaryMin?: number | null
  salaryMax?: number | null
}): boolean {
  return job.salaryMin != null || job.salaryMax != null
}

export function salaryDisplay(job: {
  salaryMin?: number | null
  salaryMax?: number | null
  salaryNegotiable?: boolean | null
}): string {
  if (job.salaryNegotiable === true) return 'Thỏa thuận'
  if (!hasNumericSalary(job)) return ''
  const min = job.salaryMin
  const max = job.salaryMax
  if (min != null && max != null && min !== max) {
    return `${formatMillion(min)} - ${formatMillion(max)}`
  }
  return formatMillion(min ?? max ?? 0)
}

export const EDUCATION_LEVEL_LABELS: Record<string, string> = {
  IntermediateOrHigher: 'Trung cấp trở lên',
  CollegeOrHigher: 'Cao đẳng trở lên',
  BachelorOrHigher: 'Đại học trở lên',
  Postgraduate: 'Sau đại học',
}

export const WORK_TYPE_LABELS: Record<string, string> = {
  FullTime: 'Toàn thời gian',
  PartTime: 'Bán thời gian',
  Internship: 'Thực tập',
  Other: 'Khác',
}

export const WORK_ARRANGEMENT_LABELS: Record<string, string> = {
  Onsite: 'Làm việc trực tiếp tại bệnh viện',
  Remote: 'Làm việc từ xa',
  Hybrid: 'Kết hợp trực tiếp và từ xa',
}

export const WORK_TYPE_FILTER_OPTIONS = [
  { value: 'FullTime', label: 'Toàn thời gian' },
  { value: 'PartTime', label: 'Bán thời gian' },
  { value: 'Internship', label: 'Thực tập' },
  { value: 'Other', label: 'Khác' },
] as const

export const WORK_ARRANGEMENT_FILTER_OPTIONS = [
  { value: 'Onsite', label: 'Làm việc trực tiếp tại bệnh viện' },
  { value: 'Remote', label: 'Làm việc từ xa' },
  { value: 'Hybrid', label: 'Kết hợp trực tiếp và từ xa' },
] as const

export function catalogLabel(
  labels: Record<string, string>,
  code?: string | null,
  name?: string | null,
): string {
  if (name?.trim()) return name.trim()
  if (!code?.trim()) return ''
  return labels[code] ?? code
}

function formatMillion(amount: number): string {
  const trieu = amount / MILLION
  const text =
    Number.isInteger(trieu) ? String(trieu) : trieu.toFixed(1).replace(/\.0$/, '')
  return `${text} triệu`
}

export const ALLOWED_UPLOAD_EXTENSIONS = [
  '.pdf',
  '.doc',
  '.docx',
  '.jpg',
  '.jpeg',
  '.png',
] as const

export const MAX_UPLOAD_BYTES = 20 * 1024 * 1024

export function allowsPortalApplications(codes?: string | null): boolean {
  return (codes ?? '').split(',').some((code) => ['portal', 'online'].includes(code.trim().toLowerCase()))
}

export type Notice = { noticeId: string; title: string }
export type PublishedMatch = {
  noticeId: string
  title: string
  trackingCode: string
  fullName: string
  positionTitle?: string | null
}
export type Screening = { trackingCode: string; fullName: string; positionTitle?: string | null; result: number }
export type Score = {
  roundId: string
  scope?: 'Written' | 'Aggregate'
  publicationKind?: 'Initial' | 'Regrading'
  roundName: string
  formCode?: string | null
  isProfileReview?: boolean
  positionId: string
  positionTitle?: string | null
  trackingCode: string
  fullName: string
  score: number | null
  writtenScore?: number | null
  interviewScore?: number | null
  writtenAbsent?: boolean | null
  interviewAbsent?: boolean | null
  outcome: number | null
  isAbsent: boolean
  publishedAt: string
  requestDeadlineAt?: string | null
}
export type Final = { positionId: string; positionTitle?: string | null; trackingCode: string; fullName: string; publishedAt: string; decision: number; isCancellation: boolean }
export type Published = Notice & { screeningPublishedAt?: string | null; screening: Screening[]; scores: Score[]; final: Final[] }

export type PortalRegradingStatus = {
  roundId: string
  scope: string
  publicationItemId: string
  originalScore: number
  publishedAt: string
  requestDeadlineAt?: string | null
  canSubmit: boolean
  blockReason?: string | null
  requestId?: string | null
  requestStatus?: string | null
  receivedAt?: string | null
  requestContent?: string | null
  rejectionReason?: string | null
  regradedScore?: number | null
  regradingPublishedAt?: string | null
}

export type PortalRegradingSubmitResult = {
  requestId: string
  status: string
  receivedAt: string
}
