import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Button, Form, Input, Modal, Space, Tag, Typography, message } from 'antd'
import { getPortalRegradingStatus, submitPortalRegrading } from '@/api/publicRecruitment'
import type { Score } from '@/models/publicRecruitment'
import { formatPublishedAt } from '@/pages/publishedResultDisplay'

const STATUS_LABEL: Record<string, string> = {
  Received: 'Đã tiếp nhận',
  Accepted: 'Đã chấp nhận xử lý',
  Rejected: 'Đã từ chối',
  Decided: 'Đã quyết định',
}

/** Vòng chỉ thi viết phúc khảo trên điểm của cả vòng, không có bản công bố điểm viết riêng. */
function isWrittenExam(score: Score) {
  return score.scope === 'Aggregate' && score.formCode?.toLowerCase() === 'writtenexam'
}

export function canShowPortalRegrading(score: Score) {
  if (score.publicationKind === 'Regrading') return false
  if (score.isAbsent || score.writtenAbsent) return false
  if (!score.requestDeadlineAt) return false
  if (score.scope === 'Written' || isWrittenExam(score)) return true
  return score.writtenScore != null && score.formCode?.toLowerCase() === 'writteninterview'
}

type Props = {
  noticeId: string
  trackingCode: string
  identityNumber: string
  score: Score
  publishedRegrading?: Score
}

export function PortalRegradingPanel({ noticeId, trackingCode, identityNumber, score, publishedRegrading }: Props) {
  const queryClient = useQueryClient()
  const [open, setOpen] = useState(false)
  const [form] = Form.useForm<{ requestContent: string }>()
  const scope = isWrittenExam(score) ? 'Aggregate' : 'Written'

  const statusQuery = useQuery({
    queryKey: ['portal-regrading', noticeId, trackingCode, identityNumber, score.roundId],
    queryFn: () =>
      getPortalRegradingStatus(noticeId, trackingCode, identityNumber, score.roundId, scope),
    enabled: !!noticeId && !!trackingCode && !!identityNumber && canShowPortalRegrading(score),
  })

  const submit = useMutation({
    mutationFn: (requestContent: string) =>
      submitPortalRegrading(noticeId, {
        trackingCode,
        identityNumber,
        roundId: score.roundId,
        scope,
        requestContent,
      }),
    onSuccess: () => {
      message.success('Đã gửi đơn phúc khảo.')
      setOpen(false)
      form.resetFields()
      void queryClient.invalidateQueries({
        queryKey: ['portal-regrading', noticeId, trackingCode, identityNumber, score.roundId],
      })
    },
    onError: (error: Error) => message.error(error.message),
  })

  const status = statusQuery.data
  if (!canShowPortalRegrading(score)) return null

  return (
    <div className="results-regrading" style={{ marginTop: 8 }}>
      {statusQuery.isLoading ? (
        <Typography.Text type="secondary">Đang tải trạng thái phúc khảo…</Typography.Text>
      ) : null}
      {statusQuery.isError ? (
        <Typography.Text type="danger">
          Không tải được trạng thái phúc khảo. Vui lòng thử tra cứu lại.
        </Typography.Text>
      ) : null}
      {status ? (
        <Space direction="vertical" size={4} style={{ width: '100%' }}>
          {status.requestStatus ? (
            <Typography.Text>
              Đơn phúc khảo:{' '}
              <Tag color={status.requestStatus === 'Rejected' ? 'error' : 'processing'}>
                {status.requestStatus === 'Decided'
                  ? status.regradingPublishedAt
                    ? 'Đã công bố kết quả'
                    : 'Đã quyết định, chờ công bố'
                  : STATUS_LABEL[status.requestStatus] ?? status.requestStatus}
              </Tag>
              {status.receivedAt ? ` · ${formatPublishedAt(status.receivedAt)}` : null}
            </Typography.Text>
          ) : null}
          {status.requestContent ? (
            <Typography.Paragraph type="secondary" style={{ marginBottom: 0 }}>
              Nội dung: {status.requestContent}
            </Typography.Paragraph>
          ) : null}
          {status.rejectionReason ? (
            <Typography.Text type="danger">Lý do từ chối: {status.rejectionReason}</Typography.Text>
          ) : null}
          {!publishedRegrading && status.requestStatus === 'Decided' && status.regradedScore != null && status.regradingPublishedAt ? (
            <Typography.Text>
              Điểm phúc khảo: <strong>{status.regradedScore}</strong>
              {` · Công bố ${formatPublishedAt(status.regradingPublishedAt)}`}
            </Typography.Text>
          ) : null}
          {status.canSubmit ? (
            <Button type="primary" size="small" loading={submit.isPending} onClick={() => setOpen(true)}>
              Nộp đơn phúc khảo
            </Button>
          ) : status.blockReason && !status.requestId ? (
            <Typography.Text type="secondary">{status.blockReason}</Typography.Text>
          ) : null}
        </Space>
      ) : null}
      {publishedRegrading && (publishedRegrading.writtenScore ?? publishedRegrading.score) != null ? (
        <div><Typography.Text>Điểm phúc khảo: <strong>{publishedRegrading.writtenScore ?? publishedRegrading.score}</strong>{` · Công bố ${formatPublishedAt(publishedRegrading.publishedAt)}`}</Typography.Text></div>
      ) : null}
      <Modal
        title="Nộp đơn phúc khảo bài thi viết"
        open={open}
        okText="Gửi đơn"
        cancelText="Hủy"
        confirmLoading={submit.isPending}
        onCancel={() => setOpen(false)}
        onOk={async () => {
          const values = await form.validateFields()
          await submit.mutateAsync(values.requestContent.trim())
        }}
        destroyOnClose
      >
        <Form form={form} layout="vertical">
          <Form.Item
            name="requestContent"
            label="Nội dung phúc khảo"
            rules={[
              { required: true, whitespace: true, message: 'Nhập nội dung phúc khảo' },
              { max: 2000, message: 'Tối đa 2000 ký tự' },
            ]}
          >
            <Input.TextArea rows={5} maxLength={2000} placeholder="Mô tả phần bài cần phúc khảo…" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
