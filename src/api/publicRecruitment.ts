import { apiClient, toRequestError, unwrapResult } from '@/api/client'
import type {
  ApiResult,
  Notice,
  Published,
  PortalRegradingStatus,
  PortalRegradingSubmitResult,
  PublishedMatch,
  PublicJobDetail,
  PublicJobList,
  PublicQualificationPayload,
  PublicRecruitmentCatalogs,
  PublicSubmitApplicationResult,
  PublicWorkHistoryPayload,
} from '@/models/publicRecruitment'

const NOTICES_URL = '/api/public/recruitment/notices'
const POSITIONS_URL = '/api/public/recruitment/positions'
const APPLICATIONS_URL = '/api/public/recruitment/applications'

export interface SubmitApplicationPayload {
  noticeId: string
  batchPositionId: string
  fullName: string
  identityNumber: string
  phone: string
  dateOfBirth: string
  email?: string
  genderId?: string
  ethnicId?: string
  religionId?: string
  identityIssueDate?: string
  identityIssuePlace?: string
  placeOfOrigin?: string
  permanentAddress?: string
  currentAddress?: string
  healthStatus?: string
  generalEducationId?: string
  professionalQualificationId?: string
  hasPriority: boolean
  priorityObjectIds: string[]
  notificationChannelCodes: string[]
  qualifications: PublicQualificationPayload[]
  workHistories: PublicWorkHistoryPayload[]
  declarationAccepted: boolean
  cvFiles: File[]
  applicationFiles: File[]
  certificateFiles: File[]
  otherFiles: File[]
}

export async function getPublicJobs(): Promise<PublicJobList> {
  try {
    const response = await apiClient.get<ApiResult<PublicJobList>>(NOTICES_URL)
    return unwrapResult(response.data)
  } catch (error) {
    throw toRequestError(error, 'Không tải được danh sách tin tuyển dụng.')
  }
}

export async function getPublicJob(
  batchPositionId: string,
): Promise<PublicJobDetail> {
  try {
    const response = await apiClient.get<ApiResult<PublicJobDetail>>(
      `${POSITIONS_URL}/${batchPositionId}`,
    )
    return unwrapResult(response.data)
  } catch (error) {
    throw toRequestError(error, 'Không tải được chi tiết vị trí tuyển dụng.')
  }
}

export async function getPublicCatalogs(): Promise<PublicRecruitmentCatalogs> {
  try {
    const response = await apiClient.get<ApiResult<PublicRecruitmentCatalogs>>(
      `${APPLICATIONS_URL}/catalogs`,
    )
    return unwrapResult(response.data)
  } catch (error) {
    throw toRequestError(error, 'Không tải được danh mục đăng ký dự tuyển.')
  }
}

export async function downloadPublicRegistrationForm(
  publicAccessToken: string,
  fileName: string,
): Promise<void> {
  try {
    const response = await apiClient.get(
      `${APPLICATIONS_URL}/form/${publicAccessToken}`,
      { responseType: 'blob' },
    )
    const contentType = String(
      response.headers['content-type'] ?? 'application/octet-stream',
    )
    const blob = new Blob([response.data], { type: contentType })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = fileNameFromDisposition(response.headers['content-disposition']) || fileName
    document.body.appendChild(link)
    link.click()
    link.remove()
    URL.revokeObjectURL(url)
  } catch (error) {
    throw toRequestError(error, 'Không tải được phiếu đăng ký.')
  }
}

function fileNameFromDisposition(header?: string): string | undefined {
  if (!header) return undefined
  const utf = /filename\*=UTF-8''([^;]+)/i.exec(header)
  if (utf?.[1]) return decodeURIComponent(utf[1])
  const ascii = /filename="?([^";]+)"?/i.exec(header)
  return ascii?.[1]
}

function appendIf(form: FormData, name: string, value?: string | null) {
  if (value?.trim()) form.append(name, value.trim())
}

export async function submitPublicApplication(
  payload: SubmitApplicationPayload,
): Promise<PublicSubmitApplicationResult> {
  const form = new FormData()
  form.append('noticeId', payload.noticeId)
  form.append('batchPositionId', payload.batchPositionId)
  form.append('fullName', payload.fullName.trim())
  form.append('identityNumber', payload.identityNumber.trim())
  form.append('phone', payload.phone.trim())
  form.append('contactFullNameSnapshot', payload.fullName.trim())
  form.append('contactPhoneSnapshot', payload.phone.trim())

  form.append('dateOfBirth', payload.dateOfBirth)
  form.append('declarationAccepted', payload.declarationAccepted ? 'true' : 'false')
  form.append('hasPriority', payload.hasPriority ? 'true' : 'false')
  if (payload.email?.trim()) {
    const email = payload.email.trim()
    form.append('email', email)
    form.append('contactEmailSnapshot', email)
  }
  appendIf(form, 'genderId', payload.genderId)
  appendIf(form, 'ethnicId', payload.ethnicId)
  appendIf(form, 'religionId', payload.religionId)
  appendIf(form, 'identityIssueDate', payload.identityIssueDate)
  appendIf(form, 'identityIssuePlace', payload.identityIssuePlace)
  appendIf(form, 'placeOfOrigin', payload.placeOfOrigin)
  appendIf(form, 'permanentAddress', payload.permanentAddress)
  appendIf(form, 'currentAddress', payload.currentAddress)
  appendIf(form, 'healthStatus', payload.healthStatus)
  appendIf(form, 'generalEducationId', payload.generalEducationId)
  appendIf(form, 'professionalQualificationId', payload.professionalQualificationId)

  payload.priorityObjectIds.forEach((id, i) => {
    form.append(`priorityObjectIds[${i}]`, id)
  })
  payload.notificationChannelCodes.forEach((code, i) => {
    form.append(`notificationChannelCodes[${i}]`, code)
  })
  payload.qualifications.forEach((q, i) => {
    appendIf(form, `qualifications[${i}].trainingInstitutionName`, q.trainingInstitutionName)
    appendIf(form, `qualifications[${i}].issuedAt`, q.issuedAt)
    appendIf(form, `qualifications[${i}].qualificationId`, q.qualificationId)
    appendIf(form, `qualifications[${i}].certificateNumber`, q.certificateNumber)
    appendIf(form, `qualifications[${i}].majorName`, q.majorName)
    appendIf(form, `qualifications[${i}].industryName`, q.industryName)
    appendIf(form, `qualifications[${i}].educationTypeId`, q.educationTypeId)
    appendIf(form, `qualifications[${i}].classification`, q.classification)
    form.append(
      `qualifications[${i}].isPrimaryForPosition`,
      q.isPrimaryForPosition ? 'true' : 'false',
    )
  })
  payload.workHistories.forEach((w, i) => {
    appendIf(form, `workHistories[${i}].fromDate`, w.fromDate)
    appendIf(form, `workHistories[${i}].toDate`, w.toDate)
    appendIf(form, `workHistories[${i}].organizationName`, w.organizationName)
  })

  for (const file of payload.cvFiles) {
    form.append('cv', file)
  }
  for (const file of payload.applicationFiles) {
    form.append('application', file)
  }
  for (const file of payload.certificateFiles) {
    form.append('certificates', file)
  }
  for (const file of payload.otherFiles) {
    form.append('other', file)
  }

  try {
    const response = await apiClient.post<
      ApiResult<PublicSubmitApplicationResult>
    >(APPLICATIONS_URL, form)
    return unwrapResult(response.data)
  } catch (error) {
    throw toRequestError(error, 'Không gửi được hồ sơ. Vui lòng thử lại.')
  }
}

export async function getPublishedResultsNotices(): Promise<Notice[]> {
  try {
    const response = await apiClient.get<ApiResult<Notice[]>>(`${NOTICES_URL}/published-results`)
    return unwrapResult(response.data)
  } catch (error) {
    throw toRequestError(error, 'Không tải được danh sách kết quả.')
  }
}

export async function getPublishedResults(noticeId: string): Promise<Published> {
  try {
    const response = await apiClient.get<ApiResult<Published>>(`${NOTICES_URL}/${noticeId}/published-results`)
    return unwrapResult(response.data)
  } catch (error) {
    throw toRequestError(error, 'Không tải được kết quả công bố.')
  }
}

export async function lookupPublishedResults(
  trackingCode: string,
  identityNumber?: string,
): Promise<PublishedMatch[]> {
  try {
    const response = await apiClient.get<ApiResult<PublishedMatch[]>>(
      `${NOTICES_URL}/published-results/lookup`,
      { params: { trackingCode, identityNumber: identityNumber?.trim() || undefined },
      },
    )
    return unwrapResult(response.data)
  } catch (error) {
    throw toRequestError(error, 'Không tra cứu được kết quả.')
  }
}

export async function getPortalRegradingStatus(
  noticeId: string,
  trackingCode: string,
  identityNumber: string,
  roundId: string,
  scope = 'Written',
): Promise<PortalRegradingStatus> {
  try {
    const response = await apiClient.get<ApiResult<PortalRegradingStatus>>(
      `${NOTICES_URL}/${noticeId}/portal/regrading-status`,
      { params: { trackingCode, identityNumber, roundId, scope } },
    )
    return unwrapResult(response.data)
  } catch (error) {
    throw toRequestError(error, 'Không tải được trạng thái phúc khảo.')
  }
}

export async function submitPortalRegrading(
  noticeId: string,
  body: {
    trackingCode: string
    identityNumber: string
    roundId: string
    scope?: string
    requestContent: string
  },
): Promise<PortalRegradingSubmitResult> {
  try {
    const response = await apiClient.post<ApiResult<PortalRegradingSubmitResult>>(
      `${NOTICES_URL}/${noticeId}/portal/regrading-requests`,
      body,
    )
    return unwrapResult(response.data)
  } catch (error) {
    throw toRequestError(error, 'Không gửi được đơn phúc khảo.')
  }
}
