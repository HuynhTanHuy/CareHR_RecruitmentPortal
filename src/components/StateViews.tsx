import { Alert, Button, Empty, Spin } from 'antd'
import { Link } from '@tanstack/react-router'
import type { ReactNode } from 'react'

export function PageLoading({ tip = 'Đang tải...' }: { tip?: string }) {
  return (
    <div className="state-block">
      <Spin size="large" tip={tip}>
        <div className="state-spin-placeholder" />
      </Spin>
    </div>
  )
}

export function PageEmpty({
  description,
}: {
  description: string
}) {
  return (
    <div className="state-block">
      <Empty description={description} />
    </div>
  )
}

export function PageError({
  fallback,
  onRetry,
}: {
  error?: unknown
  fallback: string
  onRetry?: () => void
}) {
  return (
    <Alert className="page-width page-section"
      type="error"
      showIcon
      message="Không tải được dữ liệu"
      description={
        <div>
          <p>{fallback}</p>
          <div className="state-actions">
            {onRetry ? (
              <Button onClick={onRetry}>Thử lại</Button>
            ) : null}
            <Link to="/">
              <Button type="link">Về danh sách tin tuyển dụng</Button>
            </Link>
          </div>
        </div>
      }
    />
  )
}

export function Section({
  title,
  children,
}: {
  title: string
  children: ReactNode
}) {
  return (
    <section className="content-section">
      <h2>{title}</h2>
      <div className="content-section-body">{children}</div>
    </section>
  )
}

export function hasText(value: string | null | undefined): value is string {
  return Boolean(value && value.trim())
}

export function TextBlock({ value }: { value: string }) {
  return <div className="text-block">{value}</div>
}
