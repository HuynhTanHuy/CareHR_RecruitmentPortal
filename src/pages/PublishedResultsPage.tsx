import { useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Alert, Button, Card, Empty, Input, Select, Space, Spin, Table, Tabs, Typography } from 'antd'
import dayjs from 'dayjs'
import { getPublishedResults, getPublishedResultsNotices } from '@/api/publicRecruitment'
import type { Screening, Score, Final } from '@/models/publicRecruitment'

const date = (value?: string | null) => value ? dayjs(value).format('DD/MM/YYYY HH:mm') : '—'

export function PublishedResultsPage() {
  const [noticeId, setNoticeId] = useState<string>()
  const [trackingCode, setTrackingCode] = useState('')
  const [position, setPosition] = useState<string>()
  const [round, setRound] = useState<string>()
  const notices = useQuery({ queryKey: ['published-results'], queryFn: getPublishedResultsNotices })
  const results = useQuery({ queryKey: ['published-results', noticeId], enabled: !!noticeId, queryFn: () => getPublishedResults(noticeId!) })
  const data = results.data
  const positions = useMemo(() => Array.from(new Set([...(data?.screening ?? []).map(x => x.positionTitle), ...(data?.scores ?? []).map(x => x.positionTitle), ...(data?.final ?? []).map(x => x.positionTitle)])).map(value => ({ value, label: value })), [data])
  const rounds = useMemo(() => Array.from(new Map((data?.scores ?? []).map(x => [x.roundId, { value: x.roundId, label: x.roundName }])).values()), [data])
  const matches = (row: { trackingCode: string; positionTitle: string }) => (!trackingCode.trim() || row.trackingCode.toLowerCase().includes(trackingCode.trim().toLowerCase())) && (!position || row.positionTitle === position)
  const base = [{ title: 'Mã hồ sơ', dataIndex: 'trackingCode' }, { title: 'Họ tên', dataIndex: 'fullName' }, { title: 'Vị trí', dataIndex: 'positionTitle' }]
  return <div className="page-width"><Card title="Kết quả tuyển dụng">
    {notices.isLoading ? <Spin /> : notices.error ? <Alert type="error" showIcon message="Không tải được danh sách kết quả" action={<Button onClick={() => void notices.refetch()}>Thử lại</Button>} /> : notices.data?.length ? <Space wrap style={{ marginBottom: 16 }}>
      <Select placeholder="Chọn đợt tuyển dụng" style={{ minWidth: 260 }} value={noticeId} options={notices.data.map(n => ({ value: n.noticeId, label: n.title }))} onChange={value => { setNoticeId(value); setPosition(undefined); setRound(undefined) }} />
      <Input.Search allowClear placeholder="Mã hồ sơ" onChange={e => setTrackingCode(e.target.value)} style={{ width: 180 }} />
      <Select allowClear placeholder="Vị trí" value={position} options={positions} onChange={setPosition} style={{ minWidth: 180 }} />
      <Select allowClear placeholder="Vòng thi" value={round} options={rounds} onChange={setRound} style={{ minWidth: 180 }} />
    </Space> : <Empty description="Chưa có kết quả được công bố" />}
    {results.isLoading && noticeId ? <Spin /> : results.error ? <Alert type="error" showIcon message="Không tải được kết quả công bố" action={<Button onClick={() => void results.refetch()}>Thử lại</Button>} /> : data ? <Tabs items={[
      { key: 'screening', label: 'Sơ tuyển', children: <><Typography.Paragraph>Ngày công bố: {date(data.screeningPublishedAt)}</Typography.Paragraph><Table rowKey="trackingCode" scroll={{ x: 650 }} dataSource={data.screening.filter(matches)} columns={[...base, { title: 'Kết quả', render: (_: unknown, row: Screening) => row.result === 1 ? 'Đủ điều kiện' : 'Không đủ điều kiện' }]} locale={{ emptyText: 'Không có kết quả sơ tuyển' }} /></> },
      { key: 'scores', label: 'Điểm từng vòng', children: <Table rowKey={row => `${row.roundId}-${row.scope ?? 'Aggregate'}-${row.publicationKind ?? 'Initial'}-${row.trackingCode}`} scroll={{ x: 1050 }} dataSource={data.scores.filter(x => matches(x) && (!round || x.roundId === round))} columns={[...base, { title: 'Vòng', dataIndex: 'roundName' }, { title: 'Phạm vi', render: (_: unknown, row: Score) => row.scope === 'Written' ? (row.publicationKind === 'Regrading' ? 'Điểm viết sau phúc khảo' : 'Điểm viết đã công bố') : (row.publicationKind === 'Regrading' ? 'Kết quả tổng hợp sau phúc khảo' : 'Kết quả tổng hợp') }, { title: 'Điểm viết', render: (_: unknown, row: Score) => row.writtenAbsent ? 'Vắng' : row.writtenScore ?? '—' }, { title: 'Điểm phỏng vấn', render: (_: unknown, row: Score) => row.scope === 'Written' ? '—' : row.interviewAbsent ? 'Vắng' : row.interviewScore ?? '—' }, { title: 'Điểm tổng hợp', render: (_: unknown, row: Score) => row.scope === 'Written' ? '—' : row.isAbsent ? 'Vắng' : row.score ?? '—' }, { title: 'Kết quả', render: (_: unknown, row: Score) => row.scope === 'Written' ? '—' : row.isAbsent ? 'Vắng' : row.outcome === 1 ? 'Đạt' : row.outcome === 2 ? 'Không đạt' : '—' }, { title: 'Ngày công bố', render: (_: unknown, row: Score) => date(row.publishedAt) }, { title: 'Hạn phúc khảo', render: (_: unknown, row: Score) => date(row.requestDeadlineAt) }]} locale={{ emptyText: 'Không có điểm được công bố' }} /> },
      { key: 'final', label: 'Trúng tuyển chính thức', children: <Table rowKey="trackingCode" scroll={{ x: 700 }} dataSource={data.final.filter(matches)} columns={[...base, { title: 'Kết quả', render: () => 'Trúng tuyển' }, { title: 'Ngày công bố', render: (_: unknown, row: Final) => date(row.publishedAt) }]} locale={{ emptyText: 'Không có kết quả trúng tuyển được công bố' }} /> },
    ]} /> : noticeId ? <Empty description="Không có kết quả được công bố" /> : null}
  </Card></div>
}
