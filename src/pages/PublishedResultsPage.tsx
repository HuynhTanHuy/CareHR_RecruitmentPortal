import { useEffect, useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { AuditOutlined, CheckCircleOutlined, SearchOutlined, SafetyCertificateOutlined } from '@ant-design/icons'
import {
  Button,
  Card,
  Descriptions,
  Empty,
  Input,
  Select,
  Space,
  Table,
  Tabs,
  Tag,
  Typography,
} from 'antd'
import {
  getPublishedResults,
  getPublishedResultsNotices,
  lookupPublishedResults,
} from '@/api/publicRecruitment'
import { PageError, PageLoading } from '@/components/StateViews'
import type { Final, Score, Screening } from '@/models/publicRecruitment'
import {
  formatDutyTitle,
  formatPublishedAt,
  formatScore,
  identityColumns,
  publicationGroupKey,
  PublicationMeta,
  roundOutcomeTag,
  scoreValueColumns,
  screeningResultTag,
} from '@/pages/publishedResultDisplay'

export function PublishedResultsPage() {
  const [lookupInput, setLookupInput] = useState('')
  const [submittedCode, setSubmittedCode] = useState<string>()
  const [chosenNoticeId, setChosenNoticeId] = useState<string>()
  const [listNoticeId, setListNoticeId] = useState<string>()
  const [position, setPosition] = useState<string>()
  const [round, setRound] = useState<string>()
  const [listTab, setListTab] = useState('screening')

  const notices = useQuery({
    queryKey: ['published-results'],
    queryFn: getPublishedResultsNotices,
  })

  const lookup = useQuery({
    queryKey: ['published-results-lookup', submittedCode],
    enabled: !!submittedCode,
    queryFn: () => lookupPublishedResults(submittedCode!),
  })

  const matches = lookup.data ?? []
  const selectedMatch =
    matches.length === 1
      ? matches[0]
      : matches.find((m) => m.noticeId === chosenNoticeId)

  const personalResults = useQuery({
    queryKey: ['published-results', selectedMatch?.noticeId],
    enabled: !!selectedMatch?.noticeId,
    queryFn: () => getPublishedResults(selectedMatch!.noticeId),
  })

  const listResults = useQuery({
    queryKey: ['published-results', listNoticeId],
    enabled: !!listNoticeId,
    queryFn: () => getPublishedResults(listNoticeId!),
  })

  const listData = listResults.data
  const positions = useMemo(() => {
    const titles = [
      ...(listData?.screening ?? []).map((x) => x.positionTitle),
      ...(listData?.scores ?? []).map((x) => x.positionTitle),
      ...(listData?.final ?? []).map((x) => x.positionTitle),
    ].filter((value): value is string => !!value?.trim())
    return Array.from(new Set(titles)).map((value) => ({ value, label: value }))
  }, [listData])
  const rounds = useMemo(
    () =>
      Array.from(
        new Map(
          (listData?.scores ?? []).map((x) => [
            x.roundId,
            { value: x.roundId, label: x.roundName },
          ]),
        ).values(),
      ),
    [listData],
  )

  useEffect(() => {
    if (notices.data?.length === 1 && !listNoticeId) {
      setListNoticeId(notices.data[0].noticeId)
    }
  }, [listNoticeId, notices.data])

  const matchesDuty = (row: { positionTitle?: string | null }) =>
    !position || row.positionTitle === position

  const runLookup = () => {
    const code = lookupInput.trim()
    setChosenNoticeId(undefined)
    setSubmittedCode(code || undefined)
  }

  const personal = useMemo(() => {
    const data = personalResults.data
    const code = selectedMatch?.trackingCode
    if (!data || !code) return null
    const screening = data.screening.find((x) => x.trackingCode === code)
    const scores = data.scores.filter((x) => x.trackingCode === code)
    const final = data.final.find((x) => x.trackingCode === code)
    return { data, screening, scores, final }
  }, [personalResults.data, selectedMatch])

  return (
    <div className="page-width results-page">
      <section className="results-hero">
        <div className="results-hero-copy">
          <span className="results-eyebrow"><SafetyCertificateOutlined /> THÔNG TIN TUYỂN DỤNG</span>
          <h1>Tra cứu kết quả tuyển dụng</h1>
          <p>Nhập mã hồ sơ để theo dõi kết quả sơ tuyển và các vòng thi đã được công bố.</p>
          <form className="results-lookup" onSubmit={(event) => { event.preventDefault(); runLookup() }}>
            <label htmlFor="results-tracking-code">Mã hồ sơ</label>
            <div className="results-search-control">
              <Input
                id="results-tracking-code"
                allowClear
                autoComplete="off"
                prefix={<SearchOutlined aria-hidden />}
                placeholder="Nhập mã hồ sơ của bạn"
                value={lookupInput}
                onChange={(event) => setLookupInput(event.target.value)}
              />
              <Button type="primary" htmlType="submit" loading={lookup.isFetching}>
                Tra cứu
              </Button>
            </div>
            <span className="results-lookup-hint">Mã hồ sơ được cung cấp khi bạn đăng ký ứng tuyển.</span>
          </form>
        </div>
      </section>

      {lookup.isFetching ? <PageLoading tip="Đang tra cứu..." /> : null}
      {lookup.isError ? (
        <PageError
          fallback="Không tra cứu được kết quả. Vui lòng thử lại."
          onRetry={() => void lookup.refetch()}
        />
      ) : null}
      {submittedCode && lookup.isSuccess && matches.length === 0 ? (
        <Empty description="Không tìm thấy hồ sơ phù hợp trong các kết quả đã công bố." />
      ) : null}
      {matches.length > 1 && !selectedMatch ? (
        <Card size="small" title="Chọn hồ sơ phù hợp" style={{ marginBottom: 24 }}>
          <Typography.Paragraph type="secondary">
            Mã hồ sơ xuất hiện ở nhiều kỳ tuyển dụng. Chọn đúng hồ sơ của bạn.
          </Typography.Paragraph>
          <Space direction="vertical" style={{ width: '100%' }}>
            {matches.map((item) => (
              <Button
                key={item.noticeId}
                block
                onClick={() => setChosenNoticeId(item.noticeId)}
              >
                {item.title} · {formatDutyTitle(item.positionTitle)} · {item.fullName}
              </Button>
            ))}
          </Space>
        </Card>
      ) : null}

      {selectedMatch && personalResults.isError ? (
        <PageError
          fallback="Không tải được kết quả của hồ sơ."
          onRetry={() => void personalResults.refetch()}
        />
      ) : null}
      {selectedMatch && personalResults.isFetching ? (
        <PageLoading tip="Đang tải kết quả hồ sơ..." />
      ) : null}
      {selectedMatch && personal ? (
        <Card className="results-personal results-enter" title={<span className="results-card-title"><span className="results-section-icon"><AuditOutlined /></span><span>Kết quả hồ sơ <small>Thông tin kết quả đã công bố</small></span></span>}>
          <Descriptions column={{ xs: 1, sm: 2, lg: 3 }} layout="vertical" size="small" colon={false}>
            <Descriptions.Item label="Họ và tên">{selectedMatch.fullName}</Descriptions.Item>
            <Descriptions.Item label="Mã hồ sơ">{selectedMatch.trackingCode}</Descriptions.Item>
            <Descriptions.Item label="Chức vụ tuyển dụng">
              {formatDutyTitle(selectedMatch.positionTitle)}
            </Descriptions.Item>
            <Descriptions.Item label="Kỳ tuyển dụng">{selectedMatch.title}</Descriptions.Item>
            <Descriptions.Item label="Kết quả sơ tuyển">
              {personal.data.screeningPublishedAt
                ? personal.screening
                  ? screeningResultTag(personal.screening.result)
                  : 'Không có trong danh sách đã công bố'
                : 'Chưa công bố'}
            </Descriptions.Item>
            <Descriptions.Item label="Trúng tuyển chính thức">
              {personal.final ? (
                <Tag color="success">Trúng tuyển</Tag>
              ) : personal.data.final.length > 0 ? (
                'Không có trong danh sách đã công bố'
              ) : (
                'Chưa công bố'
              )}
            </Descriptions.Item>
          </Descriptions>
          {personal.scores.length === 0 ? (
            <Typography.Paragraph type="secondary" style={{ marginTop: 12 }}>
              Chưa có kết quả vòng thi được công bố cho hồ sơ này.
            </Typography.Paragraph>
          ) : (
            personal.scores.map((row) => (
              <div key={publicationGroupKey(row)} className="results-round">
                <div className="results-round-heading"><span className="results-round-dot"><CheckCircleOutlined /></span><Typography.Text strong>{row.roundName}</Typography.Text></div>
                <PublicationMeta
                  publishedAt={row.publishedAt}
                  requestDeadlineAt={row.requestDeadlineAt}
                />
                <Space wrap>
                  {scoreValueColumns(row).map((col) => (
                    <Typography.Text key={String(col.title)}>
                      {String(col.title)}:{' '}
                      {col.title === 'Điểm viết'
                        ? formatScore(row.writtenScore)
                        : col.title === 'Điểm phỏng vấn'
                          ? formatScore(row.interviewScore)
                          : col.title === 'Điểm tổng hợp'
                            ? formatScore(row.score)
                            : formatScore(row.score ?? row.writtenScore)}
                    </Typography.Text>
                  ))}
                  <span>Kết quả: {roundOutcomeTag(row)}</span>
                </Space>
              </div>
            ))
          )}
          {personal.final ? (
            <Typography.Paragraph type="secondary" style={{ marginTop: 12 }}>
              Ngày công bố trúng tuyển: {formatPublishedAt(personal.final.publishedAt)}
            </Typography.Paragraph>
          ) : null}
        </Card>
      ) : null}

      <section className="results-section results-enter">
        <div className="results-section-heading"><div><span className="results-eyebrow">THÔNG BÁO CHÍNH THỨC</span><h2>Danh sách công bố công khai</h2><p>Xem kết quả tuyển dụng theo từng kỳ và vị trí.</p></div></div>
        {notices.isLoading ? <PageLoading /> : null}
        {notices.isError ? (
          <PageError
            fallback="Không tải được danh sách kết quả đã công bố."
            onRetry={() => void notices.refetch()}
          />
        ) : null}
        {notices.isSuccess && notices.data.length === 0 ? (
          <Empty description="Chưa có kết quả được công bố." />
        ) : null}
        {notices.data?.length ? (
          <Space wrap className="results-filters">
            <Select
              placeholder="Chọn kỳ tuyển dụng"
              style={{ minWidth: 280 }}
              value={listNoticeId}
              options={notices.data.map((n) => ({ value: n.noticeId, label: n.title }))}
              onChange={(value) => {
                setListNoticeId(value)
                setPosition(undefined)
                setRound(undefined)
              }}
            />
            {positions.length > 0 ? (
              <Select
                allowClear
                placeholder="Chức vụ tuyển dụng"
                value={position}
                options={positions}
                onChange={setPosition}
                style={{ minWidth: 200 }}
              />
            ) : null}
            {listTab === 'scores' && rounds.length > 0 ? (
              <Select
                allowClear
                placeholder="Vòng thi"
                value={round}
                options={rounds}
                onChange={setRound}
                style={{ minWidth: 200 }}
              />
            ) : null}
          </Space>
        ) : null}

        {listResults.isFetching && listNoticeId ? <PageLoading /> : null}
        {listResults.isError ? (
          <PageError
            fallback="Không tải được kết quả công bố."
            onRetry={() => void listResults.refetch()}
          />
        ) : null}
        {listData ? (
          <Tabs
            activeKey={listTab}
            onChange={setListTab}
            items={[
              {
                key: 'screening',
                label: 'Sơ tuyển',
                children: (
                  <>
                    {listData.screeningPublishedAt ? (
                      <PublicationMeta publishedAt={listData.screeningPublishedAt} />
                    ) : null}
                    <Table<Screening>
                      rowKey="trackingCode"
                      size="small"
                      scroll={{ x: 720 }}
                      pagination={false}
                      dataSource={listData.screening.filter(matchesDuty)}
                      columns={[
                        ...identityColumns<Screening>(),
                        {
                          title: 'Kết quả',
                          width: 160,
                          align: 'center',
                          render: (_, row) => screeningResultTag(row.result),
                        },
                      ]}
                      locale={{ emptyText: 'Chưa công bố kết quả sơ tuyển hoặc không có dữ liệu phù hợp.' }}
                    />
                  </>
                ),
              },
              {
                key: 'scores',
                label: 'Kết quả từng vòng',
                children: <PublishedScoreTables scores={listData.scores.filter((x) => matchesDuty(x) && (!round || x.roundId === round))} />,
              },
              {
                key: 'final',
                label: 'Trúng tuyển chính thức',
                children: (
                  <Table<Final>
                    rowKey="trackingCode"
                    size="small"
                    scroll={{ x: 720 }}
                    pagination={false}
                    dataSource={listData.final.filter(matchesDuty)}
                    columns={[
                      ...identityColumns<Final>(),
                      {
                        title: 'Kết quả tuyển dụng',
                        width: 160,
                        align: 'center',
                        render: () => <Tag color="success">Trúng tuyển</Tag>,
                      },
                      ...(new Set(listData.final.map((x) => x.publishedAt)).size > 1
                        ? [
                            {
                              title: 'Ngày công bố',
                              width: 160,
                              render: (_: unknown, row: Final) => formatPublishedAt(row.publishedAt),
                            },
                          ]
                        : []),
                    ]}
                    locale={{ emptyText: 'Chưa công bố kết quả trúng tuyển hoặc không có dữ liệu phù hợp.' }}
                    title={
                      new Set(listData.final.map((x) => x.publishedAt)).size === 1
                        ? () => (
                            <PublicationMeta publishedAt={listData.final[0]?.publishedAt} />
                          )
                        : undefined
                    }
                  />
                ),
              },
            ]}
          />
        ) : listNoticeId && !listResults.isFetching && !listResults.isError ? (
          <Empty description="Không có dữ liệu phù hợp." />
        ) : null}
      </section>
    </div>
  )
}

function PublishedScoreTables({ scores }: { scores: Score[] }) {
  const groups = useMemo(() => {
    const map = new Map<string, Score[]>()
    for (const row of scores) {
      const key = publicationGroupKey(row)
      const list = map.get(key) ?? []
      list.push(row)
      map.set(key, list)
    }
    return Array.from(map.values())
  }, [scores])

  if (groups.length === 0) {
    return <Empty description="Chưa công bố kết quả vòng thi hoặc không có dữ liệu phù hợp." />
  }

  return (
    <Space direction="vertical" size={24} style={{ width: '100%' }}>
      {groups.map((rows) => {
        const sample = rows[0]
        const uniquePublished = new Set(rows.map((x) => x.publishedAt))
        const uniqueDeadline = new Set(rows.map((x) => x.requestDeadlineAt).filter(Boolean))
        const showDateColumn = uniquePublished.size > 1
        const showDeadlineColumn = uniqueDeadline.size > 1
        return (
          <div key={publicationGroupKey(sample)}>
            <Typography.Text strong>{sample.roundName}</Typography.Text>
            {!showDateColumn ? (
              <PublicationMeta
                publishedAt={sample.publishedAt}
                requestDeadlineAt={!showDeadlineColumn ? sample.requestDeadlineAt : null}
              />
            ) : (
              <div />
            )}
            <Table<Score>
              rowKey={(row) => `${publicationGroupKey(row)}-${row.trackingCode}`}
              size="small"
              scroll={{ x: 900 }}
              pagination={false}
              dataSource={rows}
              columns={[
                ...identityColumns<Score>(),
                ...scoreValueColumns(sample),
                {
                  title: 'Kết quả',
                  width: 130,
                  align: 'center',
                  render: (_, row) => roundOutcomeTag(row),
                },
                ...(showDateColumn
                  ? [
                      {
                        title: 'Ngày công bố',
                        width: 160,
                        render: (_: unknown, row: Score) => formatPublishedAt(row.publishedAt),
                      },
                    ]
                  : []),
                ...(showDeadlineColumn
                  ? [
                      {
                        title: 'Hạn phúc khảo',
                        width: 160,
                        render: (_: unknown, row: Score) =>
                          row.requestDeadlineAt ? formatPublishedAt(row.requestDeadlineAt) : '—',
                      },
                    ]
                  : []),
              ]}
            />
          </div>
        )
      })}
    </Space>
  )
}
