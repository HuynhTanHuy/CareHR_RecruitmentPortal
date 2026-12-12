import { Tag, Typography } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import dayjs from 'dayjs'
import type { Score } from '@/models/publicRecruitment'

export function formatPublishedAt(value?: string | null) {
  return value ? dayjs(value).format('DD/MM/YYYY HH:mm') : '—'
}

export function formatDutyTitle(value?: string | null) {
  return value?.trim() || '—'
}

export function formatScore(value?: number | null) {
  return value == null ? '—' : String(value)
}

export function screeningResultTag(result: number) {
  if (result === 1) return <Tag color="success">Đủ điều kiện</Tag>
  if (result === 2) return <Tag color="error">Không đủ điều kiện</Tag>
  return '—'
}

export function roundOutcomeTag(row: Pick<Score, 'scope' | 'isAbsent' | 'outcome'>) {
  if (row.scope === 'Written') return '—'
  if (row.isAbsent) return <Tag color="orange">Vắng thi</Tag>
  if (row.outcome === 1) return <Tag color="success">Đạt</Tag>
  if (row.outcome === 2) return <Tag color="error">Không đạt</Tag>
  if (row.outcome === 4) return <Tag color="blue">Miễn thi</Tag>
  return '—'
}

export function identityColumns<T extends { trackingCode: string; fullName: string; positionTitle?: string | null }>(
  includeStt = true,
): ColumnsType<T> {
  const columns: ColumnsType<T> = []
  if (includeStt) {
    columns.push({
      title: 'STT',
      width: 64,
      align: 'center',
      render: (_v, _r, index) => index + 1,
    })
  }
  columns.push(
    { title: 'Mã hồ sơ', dataIndex: 'trackingCode', width: 150, ellipsis: true },
    { title: 'Họ và tên', dataIndex: 'fullName', width: 200, ellipsis: true },
    {
      title: 'Chức vụ tuyển dụng',
      width: 220,
      ellipsis: true,
      render: (_, row) => formatDutyTitle(row.positionTitle),
    },
  )
  return columns
}

export function scoreValueColumns(sample: Score): ColumnsType<Score> {
  if (sample.isProfileReview || sample.formCode === 'ProfileReview') return []
  if (sample.formCode === 'WrittenInterview' && sample.scope === 'Written') {
    return [
      {
        title: 'Điểm viết',
        width: 110,
        align: 'center',
        render: (_, row) => formatScore(row.writtenScore),
      },
    ]
  }
  if (sample.formCode === 'WrittenInterview') {
    return [
      {
        title: 'Điểm viết',
        width: 110,
        align: 'center',
        render: (_, row) => formatScore(row.writtenScore),
      },
      {
        title: 'Điểm phỏng vấn',
        width: 130,
        align: 'center',
        render: (_, row) => formatScore(row.interviewScore),
      },
      {
        title: 'Điểm tổng hợp',
        width: 130,
        align: 'center',
        render: (_, row) => formatScore(row.score),
      },
    ]
  }
  return [
    {
      title: 'Điểm thi',
      width: 110,
      align: 'center',
      render: (_, row) => formatScore(row.score ?? row.writtenScore),
    },
  ]
}

export function publicationGroupKey(row: Score) {
  return `${row.roundId}|${row.scope ?? 'Aggregate'}|${row.publicationKind ?? 'Initial'}`
}

export function PublicationMeta({
  publishedAt,
  requestDeadlineAt,
}: {
  publishedAt?: string | null
  requestDeadlineAt?: string | null
}) {
  return (
    <Typography.Paragraph type="secondary" className="results-meta">
      Ngày công bố: {formatPublishedAt(publishedAt)}
      {requestDeadlineAt
        ? ` · Hạn phúc khảo: ${formatPublishedAt(requestDeadlineAt)}`
        : ''}
    </Typography.Paragraph>
  )
}
