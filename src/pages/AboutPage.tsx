import { hasText, PageLoading } from '@/components/StateViews'
import { usePublicJobs } from '@/hooks/usePublicRecruitment'

export function AboutPage() {
  const { data, isLoading } = usePublicJobs()
  const hospital = data?.hospital

  if (isLoading) {
    return <PageLoading tip="Đang tải thông tin..." />
  }

  return (
    <div className="page-width page-section about-page">
      <h1>Giới thiệu</h1>
      {hasText(hospital?.name) ? <h2>{hospital.name}</h2> : null}
      {hasText(hospital?.abbreviation) ? <p>{hospital.abbreviation}</p> : null}
      {hasText(hospital?.address) ? <p>{hospital.address}</p> : null}
      {hasText(hospital?.phoneNumber) ? (
        <p>Điện thoại: {hospital.phoneNumber}</p>
      ) : null}
      {hasText(hospital?.email) ? <p>Email: {hospital.email}</p> : null}
      {!hasText(hospital?.name) ? (
        <p>Chưa có thông tin giới thiệu bệnh viện từ dữ liệu tuyển dụng đang nhận hồ sơ.</p>
      ) : null}
    </div>
  )
}
