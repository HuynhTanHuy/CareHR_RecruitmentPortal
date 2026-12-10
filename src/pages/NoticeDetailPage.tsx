import { useParams } from '@tanstack/react-router'

import { RecruitmentJobDetail } from '@/components/RecruitmentJobDetail'
import { PageError, PageLoading } from '@/components/StateViews'
import { usePublicJob } from '@/hooks/usePublicRecruitment'

export function NoticeDetailPage() {
  const { batchPositionId } = useParams({ from: '/jobs/$batchPositionId' })
  const { data, isLoading, isError, error, refetch } =
    usePublicJob(batchPositionId)

  if (isLoading) {
    return <PageLoading tip="Đang tải chi tiết vị trí tuyển dụng..." />
  }

  if (isError || !data) {
    return (
      <PageError
        error={error}
        fallback="Vị trí tuyển dụng không còn tồn tại hoặc không còn nhận hồ sơ."
        onRetry={() => {
          void refetch()
        }}
      />
    )
  }

  return <RecruitmentJobDetail job={data} />
}
