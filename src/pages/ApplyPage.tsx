import {
  Alert,
  AutoComplete,
  Button,
  Checkbox,
  Collapse,
  DatePicker,
  Form,
  Input,
  Radio,
  Select,
} from 'antd'
import type { Dayjs } from 'dayjs'
import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from '@tanstack/react-router'

import { ApiError } from '@/api/client'
import { ApplyJobSummary } from '@/components/ApplyJobSummary'
import { ApplyStepper } from '@/components/ApplyStepper'
import { FilePicker } from '@/components/FilePicker'
import { MethodBadge } from '@/components/MethodBadge'
import { hasText, PageError, PageLoading } from '@/components/StateViews'
import {
  usePublicCatalogs,
  usePublicJob,
  useSubmitPublicApplication,
} from '@/hooks/usePublicRecruitment'
import {
  allowsPortalApplications,
  jobHeadline,
  type PublicCatalogItem,
} from '@/models/publicRecruitment'
import { DATE_PICKER_FORMAT, formatDisplayDate } from '@/utils/datetime'
import { formatFileSize, type SelectedFile } from '@/utils/files'

interface QualificationRow {
  trainingInstitutionName?: string
  issuedAt?: Dayjs
  qualificationId?: string
  certificateNumber?: string
  majorName?: string
  industryName?: string
  educationTypeId?: string
  classification?: string
  isPrimaryForPosition?: boolean
}

interface WorkHistoryRow {
  fromDate?: Dayjs
  toDate?: Dayjs
  organizationName?: string
}

interface ApplyFormValues {
  fullName: string
  identityNumber: string
  dateOfBirth?: Dayjs
  phone: string
  email?: string
  genderId?: string
  ethnicId?: string
  religionId?: string
  identityIssueDate?: Dayjs
  identityIssuePlace?: string
  placeOfOrigin?: string
  permanentAddress?: string
  currentAddress?: string
  healthStatus?: string
  generalEducationId?: string
  professionalQualificationId?: string
  hasPriority?: boolean
  priorityObjectIds?: string[]
  notificationChannelCodes?: string[]
  qualifications?: QualificationRow[]
  workHistories?: WorkHistoryRow[]
  declarationAccepted?: boolean
}

function catalogOptions(items?: PublicCatalogItem[]) {
  return (items ?? []).map((item) => ({
    value: item.id,
    label: item.name,
  }))
}

function catalogName(items: PublicCatalogItem[] | undefined, id?: string) {
  if (!id) return ''
  return items?.find((x) => x.id === id)?.name ?? ''
}

function parseCodes(value?: string | null) {
  return (value ?? '')
    .split(',')
    .map((x) => x.trim())
    .filter(Boolean)
}

function filledQualifications(rows?: QualificationRow[]) {
  return (rows ?? []).filter(
    (q): q is QualificationRow =>
      !!q &&
      !!(
        q.trainingInstitutionName?.trim() ||
        q.certificateNumber?.trim() ||
        q.qualificationId
      ),
  )
}

function filledWorkHistories(rows?: WorkHistoryRow[]) {
  return (rows ?? []).filter(
    (w): w is WorkHistoryRow =>
      !!w && !!(w.organizationName?.trim() || w.fromDate || w.toDate),
  )
}

export function ApplyPage() {
  const { batchPositionId } = useParams({ from: '/jobs/$batchPositionId/apply' })
  const navigate = useNavigate()
  const [form] = Form.useForm<ApplyFormValues>()
  const [step, setStep] = useState<1 | 2 | 3>(1)
  const [cvFiles, setCvFiles] = useState<SelectedFile[]>([])
  const [applicationFiles, setApplicationFiles] = useState<SelectedFile[]>([])
  const [certificateFiles, setCertificateFiles] = useState<SelectedFile[]>([])
  const [otherFiles, setOtherFiles] = useState<SelectedFile[]>([])
  const [review, setReview] = useState<Partial<ApplyFormValues>>({})
  const hasPriority = Form.useWatch('hasPriority', form)

  const jobQuery = usePublicJob(batchPositionId)
  const catalogsQuery = usePublicCatalogs()
  const submitMutation = useSubmitPublicApplication()

  const catalogs = catalogsQuery.data
  const noticeChannels = useMemo(
    () => parseCodes(jobQuery.data?.notificationChannelCodes),
    [jobQuery.data?.notificationChannelCodes],
  )
  const methodLabel = catalogs?.recruitmentMethods.find(
    (x) => x.code === jobQuery.data?.methodCode,
  )?.name

  if (jobQuery.isLoading || (catalogsQuery.isLoading && !catalogsQuery.data)) {
    return <PageLoading tip="Đang tải thông tin vị trí ứng tuyển..." />
  }

  if (jobQuery.isError || !jobQuery.data) {
    return (
      <PageError
        error={jobQuery.error}
        fallback="Vị trí tuyển dụng không còn tồn tại hoặc không còn nhận hồ sơ. Bạn không thể gửi hồ sơ."
        onRetry={() => {
          void jobQuery.refetch()
        }}
      />
    )
  }

  const job = jobQuery.data
  if (!allowsPortalApplications(job.submissionMethodCodes)) {
    return <Alert className="page-width page-section" type="info" showIcon
      message="Thông báo không tiếp nhận hồ sơ qua cổng tuyển dụng"
      description={<Link to="/jobs/$batchPositionId" params={{ batchPositionId }}>Xem hướng dẫn tiếp nhận hồ sơ</Link>} />
  }
  const deadline = job.applicationDeadlineAt ?? job.postingEndAt
  if (!deadline || !Number.isFinite(new Date(deadline).getTime()) || Date.now() >= new Date(deadline).getTime()) {
    return <Alert className="page-width page-section" type="info" showIcon
      message="Vị trí chưa có hạn đăng ký hợp lệ hoặc đã hết hạn"
      description={<Link to="/jobs/$batchPositionId" params={{ batchPositionId }}>Xem thông tin vị trí tuyển dụng</Link>} />
  }
  const submitting = submitMutation.isPending
  const submitErrors =
    submitMutation.error instanceof ApiError
      ? submitMutation.error.errors
      : submitMutation.error
        ? [submitMutation.error.message]
        : []
  const extraFiles = [
    ...applicationFiles.map((item) => ({
      ...item,
      kind: 'Phiếu/đơn đăng ký',
    })),
    ...certificateFiles.map((item) => ({
      ...item,
      kind: 'Bằng cấp, chứng chỉ',
    })),
    ...otherFiles.map((item) => ({
      ...item,
      kind: 'Giấy tờ khác',
    })),
  ]

  async function goStep2() {
    await form.validateFields([
      'fullName',
      'dateOfBirth',
      'phone',
      'email',
      'identityNumber',
      'hasPriority',
      'priorityObjectIds',
      'notificationChannelCodes',
      'qualifications',
      'workHistories',
    ])
    setStep(2)
  }

  function goStep3() {
    setReview(form.getFieldsValue(true))
    setStep(3)
  }

  async function handleFinish(values: ApplyFormValues) {
    if (submitting) return
    if (!values.dateOfBirth || values.hasPriority == null) {
      setStep(1)
      return
    }
    submitMutation.reset()

    try {
      const result = await submitMutation.mutateAsync({
        noticeId: job.noticeId,
        batchPositionId: job.batchPositionId,
        fullName: values.fullName,
        identityNumber: values.identityNumber,
        phone: values.phone,
        email: values.email,
        dateOfBirth: values.dateOfBirth.format('YYYY-MM-DD'),
        genderId: values.genderId,
        ethnicId: values.ethnicId,
        religionId: values.religionId,
        identityIssueDate: values.identityIssueDate?.format('YYYY-MM-DD'),
        identityIssuePlace: values.identityIssuePlace,
        placeOfOrigin: values.placeOfOrigin,
        permanentAddress: values.permanentAddress,
        currentAddress: values.currentAddress,
        healthStatus: values.healthStatus,
        generalEducationId: values.generalEducationId,
        professionalQualificationId: values.professionalQualificationId,
        hasPriority: values.hasPriority === true,
        priorityObjectIds:
          values.hasPriority === true ? (values.priorityObjectIds ?? []) : [],
        notificationChannelCodes: values.notificationChannelCodes ?? [],
        qualifications: filledQualifications(values.qualifications).map((q) => ({
            trainingInstitutionName: q.trainingInstitutionName,
            issuedAt: q.issuedAt?.format('YYYY-MM-DD'),
            qualificationId: q.qualificationId,
            certificateNumber: q.certificateNumber,
            majorName: q.majorName,
            industryName: q.industryName,
            educationTypeId: q.educationTypeId,
            classification: q.classification,
            isPrimaryForPosition: q.isPrimaryForPosition === true,
          })),
        workHistories: filledWorkHistories(values.workHistories).map((w) => ({
            fromDate: w.fromDate?.format('YYYY-MM-DD'),
            toDate: w.toDate?.format('YYYY-MM-DD'),
            organizationName: w.organizationName,
          })),
        declarationAccepted: values.declarationAccepted === true,
        cvFiles: cvFiles.map((item) => item.file),
        applicationFiles: applicationFiles.map((item) => item.file),
        certificateFiles: certificateFiles.map((item) => item.file),
        otherFiles: otherFiles.map((item) => item.file),
      })
      await navigate({
        to: '/application-success',
        search: {
          trackingCode: result.trackingCode,
          submittedAt: result.submittedAt,
          batchPositionId: job.batchPositionId,
          publicAccessToken: result.publicAccessToken,
          positionTitle: result.positionTitle ?? job.positionTitle,
          hospitalName: result.hospitalName ?? job.hospital?.name ?? undefined,
          methodCode: result.methodCode ?? job.methodCode ?? undefined,
        },
      })
    } catch {
      // Lỗi hiển thị từ submitMutation.error; giữ nguyên dữ liệu đã nhập.
    }
  }

  const priorityGroups = new Map<string, PublicCatalogItem[]>()
  for (const item of catalogs?.priorityObjects ?? []) {
    const key = item.groupName?.trim() || 'Đối tượng ưu tiên'
    const list = priorityGroups.get(key) ?? []
    list.push(item)
    priorityGroups.set(key, list)
  }

  return (
    <div className="page-width apply-page">
      <div className="apply-page-head">
        <div>
          <h1>
            Phiếu đăng ký dự tuyển: {jobHeadline(job)}{' '}
            <MethodBadge code={job.methodCode} label={methodLabel} />
          </h1>
          {job.hospital?.name ? <p>{job.hospital.name}</p> : null}
        </div>
        <Link
          to="/jobs/$batchPositionId"
          params={{ batchPositionId: job.batchPositionId }}
          className="apply-back"
        >
          Quay lại tin tuyển dụng
        </Link>
      </div>

      <ApplyStepper current={step} />

      <div className="apply-layout">
        <ApplyJobSummary job={job} />

        <div className="apply-main">
          <Form
            form={form}
            layout="vertical"
            requiredMark
            scrollToFirstError
            disabled={submitting}
            onValuesChange={(_, values) => setReview(values)}
            onFinish={(values) => {
              if (step === 1) {
                void goStep2()
                return
              }
              if (step === 3) void handleFinish(values)
            }}
          >
            <div hidden={step !== 1}>
              <h2>Thông tin đăng ký dự tuyển</h2>
              {job.track === 'Official' && (
                <Alert type="info" showIcon style={{ marginBottom: 16 }}
                  message="Phiếu đăng ký dự tuyển viên chức"
                  description={<span>Tham khảo <a href="https://xaydungchinhsach.chinhphu.vn/mau-phieu-dang-ky-du-tuyen-vien-chuc-119260707110101428.htm" target="_blank" rel="noopener noreferrer">Mẫu số 01 theo Nghị định 259/2026/NĐ-CP</a> và hướng dẫn trong thông báo tuyển dụng.</span>} />
              )}
              <Collapse
                defaultActiveKey={['personal', 'degrees', 'work', 'register']}
                items={[
                  {
                    key: 'personal',
                    label: 'I. Thông tin cá nhân',
                    children: (
                      <div className="apply-grid">
                        <Form.Item
                          name="fullName"
                          label="Họ và tên"
                          rules={[
                            { required: true, message: 'Vui lòng nhập họ và tên.' },
                            { whitespace: true, message: 'Vui lòng nhập họ và tên.' },
                          ]}
                        >
                          <Input placeholder="Nguyễn Văn A" maxLength={200} />
                        </Form.Item>
                        <Form.Item
                          name="dateOfBirth"
                          label="Ngày sinh"
                          rules={[
                            { required: true, message: 'Vui lòng chọn ngày sinh.' },
                          ]}
                        >
                          <DatePicker
                            format={DATE_PICKER_FORMAT}
                            style={{ width: '100%' }}
                            placeholder="Chọn ngày sinh"
                          />
                        </Form.Item>
                        <Form.Item name="genderId" label="Giới tính">
                          <Select
                            allowClear
                            options={catalogOptions(catalogs?.genders)}
                            placeholder="Chọn giới tính"
                          />
                        </Form.Item>
                        <Form.Item name="ethnicId" label="Dân tộc">
                          <Select
                            allowClear
                            showSearch
                            optionFilterProp="label"
                            options={catalogOptions(catalogs?.ethnics)}
                            placeholder="Chọn dân tộc"
                          />
                        </Form.Item>
                        <Form.Item name="religionId" label="Tôn giáo">
                          <Select
                            allowClear
                            showSearch
                            optionFilterProp="label"
                            options={catalogOptions(catalogs?.religions)}
                            placeholder="Chọn tôn giáo"
                          />
                        </Form.Item>
                        <Form.Item
                          name="identityNumber"
                          label="Số CCCD/CMND"
                          rules={[
                            { required: true, message: 'Vui lòng nhập số CCCD/CMND.' },
                            {
                              pattern: /^\d{9,12}$/,
                              message: 'Số CCCD/CMND gồm 9 đến 12 chữ số.',
                            },
                          ]}
                        >
                          <Input placeholder="012345678901" maxLength={12} />
                        </Form.Item>
                        <Form.Item name="identityIssueDate" label="Ngày cấp CCCD">
                          <DatePicker
                            format={DATE_PICKER_FORMAT}
                            style={{ width: '100%' }}
                          />
                        </Form.Item>
                        <Form.Item name="identityIssuePlace" label="Nơi cấp CCCD">
                          <Input maxLength={256} />
                        </Form.Item>
                        <Form.Item
                          name="phone"
                          label="Số điện thoại"
                          rules={[
                            { required: true, message: 'Vui lòng nhập số điện thoại.' },
                            {
                              pattern: /^(0|\+84)\d{8,10}$/,
                              message: 'Số điện thoại không hợp lệ.',
                            },
                          ]}
                        >
                          <Input placeholder="0901234567" maxLength={15} />
                        </Form.Item>
                        <Form.Item
                          name="email"
                          label="Email"
                          rules={[
                            { required: true, message: 'Vui lòng nhập email.' },
                            { type: 'email', message: 'Email không hợp lệ.' },
                          ]}
                        >
                          <Input placeholder="email@example.com" maxLength={200} />
                        </Form.Item>
                        <Form.Item
                          name="placeOfOrigin"
                          label="Quê quán"
                          className="apply-span-2"
                        >
                          <Input maxLength={512} />
                        </Form.Item>
                        <Form.Item
                          name="permanentAddress"
                          label="Nơi thường trú"
                          className="apply-span-2"
                        >
                          <Input maxLength={512} />
                        </Form.Item>
                        <Form.Item
                          name="currentAddress"
                          label="Nơi ở hiện tại"
                          className="apply-span-2"
                        >
                          <Input maxLength={512} />
                        </Form.Item>
                        <Form.Item name="healthStatus" label="Tình trạng sức khỏe">
                          <Select
                            allowClear
                            options={(catalogs?.healthClassifications ?? []).map(
                              (x) => ({ value: x.name, label: x.name }),
                            )}
                            placeholder="Chọn nếu có"
                          />
                        </Form.Item>
                        <Form.Item name="generalEducationId" label="Trình độ văn hóa">
                          <Select
                            allowClear
                            options={catalogOptions(catalogs?.generalEducations)}
                          />
                        </Form.Item>
                        <Form.Item
                          name="professionalQualificationId"
                          label="Trình độ chuyên môn"
                          className="apply-span-2"
                        >
                          <Select
                            allowClear
                            options={catalogOptions(catalogs?.qualifications)}
                          />
                        </Form.Item>
                      </div>
                    ),
                  },
                  {
                    key: 'degrees',
                    label: 'II. Văn bằng, chứng chỉ theo yêu cầu của vị trí việc làm',
                    children: (
                      <Form.List name="qualifications">
                        {(fields, { add, remove }) => (
                          <div>
                            {fields.map(({ key, name, ...restField }) => (
                              <div key={key} className="apply-repeat-card">
                                <div className="apply-grid">
                                  <Form.Item
                                    {...restField}
                                    name={[name, 'trainingInstitutionName']}
                                    label="Tên cơ sở đào tạo"
                                    rules={[
                                      {
                                        required: true,
                                        message: 'Nhập tên cơ sở đào tạo.',
                                      },
                                    ]}
                                  >
                                    <AutoComplete
                                      allowClear
                                      options={(catalogs?.educationPlaces ?? []).map(
                                        (x) => ({ value: x.name }),
                                      )}
                                      placeholder="Chọn hoặc nhập"
                                    />
                                  </Form.Item>
                                  <Form.Item
                                    {...restField}
                                    name={[name, 'issuedAt']}
                                    label="Thời điểm cấp"
                                  >
                                    <DatePicker
                                      format={DATE_PICKER_FORMAT}
                                      style={{ width: '100%' }}
                                    />
                                  </Form.Item>
                                  <Form.Item
                                    {...restField}
                                    name={[name, 'qualificationId']}
                                    label="Trình độ"
                                  >
                                    <Select
                                      allowClear
                                      options={catalogOptions(catalogs?.qualifications)}
                                    />
                                  </Form.Item>
                                  <Form.Item
                                    {...restField}
                                    name={[name, 'certificateNumber']}
                                    label="Số hiệu văn bằng, chứng chỉ"
                                  >
                                    <Input maxLength={128} />
                                  </Form.Item>
                                  <Form.Item
                                    {...restField}
                                    name={[name, 'industryName']}
                                    label="Ngành đào tạo"
                                  >
                                    <Input maxLength={256} />
                                  </Form.Item>
                                  <Form.Item
                                    {...restField}
                                    name={[name, 'majorName']}
                                    label="Chuyên ngành đào tạo"
                                  >
                                    <AutoComplete
                                      allowClear
                                      options={(catalogs?.educationMajors ?? []).map(
                                        (x) => ({ value: x.name }),
                                      )}
                                    />
                                  </Form.Item>
                                  <Form.Item
                                    {...restField}
                                    name={[name, 'educationTypeId']}
                                    label="Hình thức đào tạo"
                                  >
                                    <Select
                                      allowClear
                                      options={catalogOptions(catalogs?.educationTypes)}
                                    />
                                  </Form.Item>
                                  <Form.Item
                                    {...restField}
                                    name={[name, 'classification']}
                                    label="Xếp loại"
                                  >
                                    <Input maxLength={128} />
                                  </Form.Item>
                                  <Form.Item
                                    {...restField}
                                    name={[name, 'isPrimaryForPosition']}
                                    valuePropName="checked"
                                    className="apply-span-2"
                                  >
                                    <Checkbox>
                                      Văn bằng/chứng chỉ đáp ứng tiêu chuẩn vị trí dự tuyển
                                    </Checkbox>
                                  </Form.Item>
                                </div>
                                <Button danger type="link" onClick={() => remove(name)}>
                                  Xóa dòng
                                </Button>
                              </div>
                            ))}
                            <Button onClick={() => add()}>Thêm văn bằng, chứng chỉ</Button>
                          </div>
                        )}
                      </Form.List>
                    ),
                  },
                  {
                    key: 'work',
                    label: 'III. Thông tin quá trình công tác',
                    children: (
                      <Form.List name="workHistories">
                        {(fields, { add, remove }) => (
                          <div>
                            <p className="apply-lead">
                              Không bắt buộc nếu Ông/Bà chưa có quá trình công tác.
                            </p>
                            {fields.map(({ key, name, ...restField }) => (
                              <div key={key} className="apply-repeat-card">
                                <div className="apply-grid">
                                  <Form.Item
                                    {...restField}
                                    name={[name, 'fromDate']}
                                    label="Từ ngày"
                                  >
                                    <DatePicker
                                      format={DATE_PICKER_FORMAT}
                                      style={{ width: '100%' }}
                                    />
                                  </Form.Item>
                                  <Form.Item
                                    {...restField}
                                    name={[name, 'toDate']}
                                    label="Đến ngày"
                                  >
                                    <DatePicker
                                      format={DATE_PICKER_FORMAT}
                                      style={{ width: '100%' }}
                                    />
                                  </Form.Item>
                                  <Form.Item
                                    {...restField}
                                    name={[name, 'organizationName']}
                                    label="Cơ quan, tổ chức, đơn vị công tác"
                                    className="apply-span-2"
                                    rules={[
                                      {
                                        required: true,
                                        message: 'Nhập đơn vị công tác.',
                                      },
                                    ]}
                                  >
                                    <Input maxLength={512} />
                                  </Form.Item>
                                </div>
                                <Button danger type="link" onClick={() => remove(name)}>
                                  Xóa dòng
                                </Button>
                              </div>
                            ))}
                            <Button onClick={() => add()}>Thêm quá trình công tác</Button>
                          </div>
                        )}
                      </Form.List>
                    ),
                  },
                  {
                    key: 'register',
                    label: 'IV. Thông tin đăng ký dự tuyển',
                    children: (
                      <div>
                        <Form.Item
                          name="hasPriority"
                          label="Ông/Bà có thuộc đối tượng ưu tiên không?"
                          rules={[
                            {
                              required: true,
                              message: 'Vui lòng chọn Có hoặc Không.',
                            },
                          ]}
                        >
                          <Radio.Group
                            onChange={(e) => {
                              if (e.target.value !== true) {
                                form.setFieldValue('priorityObjectIds', [])
                              }
                            }}
                            options={[
                              { value: true, label: 'Có' },
                              { value: false, label: 'Không' },
                            ]}
                          />
                        </Form.Item>
                        {hasPriority === true ? (
                          <Form.Item
                            name="priorityObjectIds"
                            label="Đối tượng ưu tiên chi tiết"
                            rules={[
                              {
                                validator: async (_, value: string[] | undefined) => {
                                  if (value && value.length > 0) return
                                  throw new Error(
                                    'Khi thuộc diện ưu tiên, phải chọn ít nhất một đối tượng.',
                                  )
                                },
                              },
                            ]}
                          >
                            <Checkbox.Group className="apply-priority-group">
                              {[...priorityGroups.entries()].map(([group, items]) => (
                                <div key={group}>
                                  <strong>{group}</strong>
                                  <div>
                                    {items.map((item) => (
                                      <Checkbox key={item.id} value={item.id}>
                                        {item.name}
                                      </Checkbox>
                                    ))}
                                  </div>
                                </div>
                              ))}
                            </Checkbox.Group>
                          </Form.Item>
                        ) : null}

                        {noticeChannels.length > 0 ? (
                          <Form.Item
                            name="notificationChannelCodes"
                            label="Hình thức nhận thông báo theo thông báo tuyển dụng"
                            rules={[
                              {
                                required: true,
                                message: 'Vui lòng xác nhận hình thức nhận thông báo.',
                              },
                            ]}
                          >
                            <Checkbox.Group
                              options={noticeChannels.map((code) => ({
                                value: code,
                                label:
                                  (
                                    {
                                      SMS: 'SMS',
                                      Email: 'Email',
                                      Other: 'Phương thức điện tử khác',
                                    } as Record<string, string>
                                  )[code] ?? code,
                              }))}
                            />
                          </Form.Item>
                        ) : null}
                      </div>
                    ),
                  },
                ]}
              />
              <div className="apply-actions is-end">
                <Button type="primary" htmlType="submit" size="large">
                  Tiếp tục
                </Button>
              </div>
            </div>

            <div hidden={step !== 2}>
              <h2>Tài liệu đính kèm</h2>
              <p className="apply-lead">
                Đính kèm tài liệu theo yêu cầu của thông báo tuyển dụng. Định
                dạng hỗ trợ: PDF, DOC, DOCX, JPG, PNG (tối đa 20MB/file). CV
                không bắt buộc. Giấy tờ chứng minh ưu tiên không bắt buộc tại
                bước đăng ký.
              </p>
              {hasText(job.documentChecklist) ? (
                <Alert
                  type="warning"
                  showIcon
                  className="submit-alert"
                  message="Giấy tờ theo thông báo tuyển dụng"
                  description={
                    <pre className="apply-checklist">{job.documentChecklist}</pre>
                  }
                />
              ) : (
                <Alert
                  type="info"
                  showIcon
                  className="submit-alert"
                  message="Thông báo chưa nêu danh sách giấy tờ bắt buộc. Ông/Bà có thể đính kèm tài liệu minh chứng nếu có."
                />
              )}
              <FilePicker
                variant="hero"
                label="CV (không bắt buộc)"
                hint="Nhấp để chọn file hoặc kéo thả. Hỗ trợ PDF, DOC, DOCX, JPG, PNG (tối đa 20MB)."
                files={cvFiles}
                multiple
                disabled={submitting}
                onChange={setCvFiles}
              />

              <div className="apply-extra-docs">
                <h3>Tài liệu minh chứng</h3>
                <p className="apply-lead">Tùy chọn, theo yêu cầu của thông báo</p>
                <FilePicker
                  variant="row"
                  label="Phiếu/đơn đăng ký đã ký (nếu thông báo yêu cầu chữ ký trực tiếp)"
                  hint="Tải lên file (PDF, DOC, DOCX, JPG, PNG)"
                  files={applicationFiles}
                  multiple
                  disabled={submitting}
                  onChange={setApplicationFiles}
                />
                <FilePicker
                  variant="row"
                  label="Bằng cấp, chứng chỉ"
                  hint="Tải lên file (PDF, DOC, DOCX, JPG, PNG)"
                  files={certificateFiles}
                  multiple
                  disabled={submitting}
                  onChange={setCertificateFiles}
                />
                <FilePicker
                  variant="row"
                  label="Giấy tờ khác"
                  hint="Tải lên file (PDF, DOC, DOCX, JPG, PNG)"
                  files={otherFiles}
                  multiple
                  disabled={submitting}
                  onChange={setOtherFiles}
                />
              </div>
              <div className="apply-actions">
                <Button
                  size="large"
                  disabled={submitting}
                  onClick={() => setStep(1)}
                >
                  Quay lại
                </Button>
                <Button type="primary" size="large" onClick={goStep3}>
                  Tiếp tục
                </Button>
              </div>
            </div>

            <div hidden={step !== 3}>
              <h2>Xác nhận và cam kết</h2>
              <p className="apply-lead">
                Vui lòng kiểm tra lại thông tin phiếu đăng ký dự tuyển trước khi
                gửi. Ông/Bà có thể quay lại chỉnh sửa.
              </p>

              <section className="apply-review-block">
                <div className="apply-review-head">
                  <h3>Thông tin cá nhân</h3>
                  <button
                    type="button"
                    className="apply-edit"
                    disabled={submitting}
                    onClick={() => setStep(1)}
                  >
                    Chỉnh sửa
                  </button>
                </div>
                <dl className="apply-review-grid">
                  <div>
                    <dt>Họ và tên</dt>
                    <dd>{review.fullName?.trim() || '—'}</dd>
                  </div>
                  <div>
                    <dt>Ngày sinh</dt>
                    <dd>
                      {review.dateOfBirth
                        ? formatDisplayDate(review.dateOfBirth.format('YYYY-MM-DD'))
                        : '—'}
                    </dd>
                  </div>
                  <div>
                    <dt>Giới tính</dt>
                    <dd>{catalogName(catalogs?.genders, review.genderId) || '—'}</dd>
                  </div>
                  <div>
                    <dt>Dân tộc</dt>
                    <dd>{catalogName(catalogs?.ethnics, review.ethnicId) || '—'}</dd>
                  </div>
                  <div>
                    <dt>Tôn giáo</dt>
                    <dd>{catalogName(catalogs?.religions, review.religionId) || '—'}</dd>
                  </div>
                  <div>
                    <dt>Số CCCD/CMND</dt>
                    <dd>{review.identityNumber?.trim() || '—'}</dd>
                  </div>
                  <div>
                    <dt>Số điện thoại</dt>
                    <dd>{review.phone?.trim() || '—'}</dd>
                  </div>
                  <div>
                    <dt>Email</dt>
                    <dd>{review.email?.trim() || '—'}</dd>
                  </div>
                  <div>
                    <dt>Quê quán</dt>
                    <dd>{review.placeOfOrigin?.trim() || '—'}</dd>
                  </div>
                  <div>
                    <dt>Nơi thường trú</dt>
                    <dd>{review.permanentAddress?.trim() || '—'}</dd>
                  </div>
                  <div>
                    <dt>Nơi ở hiện tại</dt>
                    <dd>{review.currentAddress?.trim() || '—'}</dd>
                  </div>
                  <div>
                    <dt>Tình trạng sức khỏe</dt>
                    <dd>{review.healthStatus?.trim() || '—'}</dd>
                  </div>
                </dl>
              </section>

              <section className="apply-review-block">
                <div className="apply-review-head">
                  <h3>Văn bằng, chứng chỉ</h3>
                  <button type="button" className="apply-edit" onClick={() => setStep(1)}>
                    Chỉnh sửa
                  </button>
                </div>
                {filledQualifications(review.qualifications).length === 0 ? (
                  <p>Không kê khai.</p>
                ) : (
                  <ul>
                    {filledQualifications(review.qualifications).map((q, i) => (
                      <li key={i}>
                        {q.trainingInstitutionName?.trim() || '—'}
                        {q.isPrimaryForPosition ? ' (đáp ứng vị trí)' : ''}
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              <section className="apply-review-block">
                <div className="apply-review-head">
                  <h3>Quá trình công tác</h3>
                  <button type="button" className="apply-edit" onClick={() => setStep(1)}>
                    Chỉnh sửa
                  </button>
                </div>
                {filledWorkHistories(review.workHistories).length === 0 ? (
                  <p>Không kê khai.</p>
                ) : (
                  <ul>
                    {filledWorkHistories(review.workHistories).map((w, i) => (
                      <li key={i}>{w.organizationName?.trim() || '—'}</li>
                    ))}
                  </ul>
                )}
              </section>

              <section className="apply-review-block">
                <div className="apply-review-head">
                  <h3>Đối tượng ưu tiên và hình thức nhận thông báo</h3>
                  <button type="button" className="apply-edit" onClick={() => setStep(1)}>
                    Chỉnh sửa
                  </button>
                </div>
                <p>
                  Thuộc diện ưu tiên:{' '}
                  {review.hasPriority === true
                    ? 'Có'
                    : review.hasPriority === false
                      ? 'Không'
                      : '—'}
                </p>
                {review.hasPriority === true ? (
                  <ul>
                    {(review.priorityObjectIds ?? []).map((id) => (
                      <li key={id}>
                        {catalogs?.priorityObjects.find((x) => x.id === id)?.name ?? id}
                      </li>
                    ))}
                  </ul>
                ) : null}
                <p>
                  Hình thức nhận thông báo:{' '}
                  {(review.notificationChannelCodes ?? [])
                    .map((c) =>
                      (
                        {
                          SMS: 'SMS',
                          Email: 'Email',
                          Other: 'Phương thức điện tử khác',
                        } as Record<string, string>
                      )[c] ?? c,
                    )
                    .join('; ') || '—'}
                </p>
              </section>

              <section className="apply-review-block">
                <div className="apply-review-head">
                  <h3>Hồ sơ đã tải lên</h3>
                  <button
                    type="button"
                    className="apply-edit"
                    disabled={submitting}
                    onClick={() => setStep(2)}
                  >
                    Chỉnh sửa
                  </button>
                </div>
                <ul className="apply-file-review">
                  {cvFiles.length === 0 && extraFiles.length === 0 ? (
                    <li>Chưa đính kèm tài liệu</li>
                  ) : null}
                  {cvFiles.map((item) => (
                    <li key={item.id}>
                      <span className="apply-file-icon" aria-hidden>
                        PDF
                      </span>
                      <span>
                        <strong>{item.file.name}</strong>
                        <em>CV</em>
                      </span>
                      <span>{formatFileSize(item.file.size)}</span>
                    </li>
                  ))}
                  {extraFiles.map((item) => (
                    <li key={item.id}>
                      <span className="apply-file-icon" aria-hidden>
                        FILE
                      </span>
                      <span>
                        <strong>{item.file.name}</strong>
                        <em>{item.kind}</em>
                      </span>
                      <span>{formatFileSize(item.file.size)}</span>
                    </li>
                  ))}
                </ul>
              </section>

              <Form.Item
                name="declarationAccepted"
                valuePropName="checked"
                rules={[
                  {
                    validator: async (_, value) => {
                      if (step !== 3 || value === true) return
                      throw new Error(
                        'Vui lòng xác nhận cam kết thông tin trên phiếu đăng ký dự tuyển.',
                      )
                    },
                  },
                ]}
              >
                <Checkbox>
                  Tôi xin cam đoan những lời khai trên là đúng sự thật. Nếu sai,
                  tôi xin chịu trách nhiệm trước pháp luật.
                </Checkbox>
              </Form.Item>

              {submitErrors.length > 0 ? (
                <Alert
                  type="error"
                  showIcon
                  className="submit-alert"
                  message="Không gửi được hồ sơ"
                  description={
                    <ul className="error-list">
                      {submitErrors.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  }
                />
              ) : null}

              <div className="apply-actions">
                <Button
                  size="large"
                  disabled={submitting}
                  onClick={() => setStep(2)}
                >
                  Quay lại
                </Button>
                <Button
                  type="primary"
                  htmlType="submit"
                  size="large"
                  loading={submitting}
                  disabled={submitting}
                >
                  {submitting
                    ? 'Đang gửi phiếu đăng ký...'
                    : 'Gửi phiếu đăng ký dự tuyển'}
                </Button>
              </div>
            </div>
          </Form>
        </div>
      </div>
    </div>
  )
}
