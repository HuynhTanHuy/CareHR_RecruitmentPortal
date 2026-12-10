import { Link, Outlet } from '@tanstack/react-router'

import { EmployerHeader } from '@/components/EmployerHeader'
import { hasText } from '@/components/StateViews'
import { usePublicJobs } from '@/hooks/usePublicRecruitment'

export function PortalLayout() {
  const jobsQuery = usePublicJobs()
  const hospital = jobsQuery.data?.hospital

  return (
    <div className="portal-shell">
      <EmployerHeader />
      <nav className="page-width" aria-label="Điều hướng kết quả"><Link to="/results">Kết quả tuyển dụng</Link></nav>
      <main className="portal-main">
        <Outlet />
      </main>
      <footer className="employer-footer">
        <div className="page-width">
          {hasText(hospital?.name) ? <p>{hospital.name}</p> : null}
          {hasText(hospital?.address) ? <p>{hospital.address}</p> : null}
          {hasText(hospital?.phoneNumber) ? (
            <p>Điện thoại: {hospital.phoneNumber}</p>
          ) : null}
          <p>Cổng nộp hồ sơ tuyển dụng trực tuyến.</p>
        </div>
      </footer>
    </div>
  )
}
