import { Link } from '@tanstack/react-router'
import { PlusOutlined, SoundOutlined } from '@ant-design/icons'

import { hasText } from '@/components/StateViews'
import { usePublicJobs } from '@/hooks/usePublicRecruitment'

export function EmployerHeader() {
  const jobsQuery = usePublicJobs()
  const hospital = jobsQuery.data?.hospital
  const hospitalName = hasText(hospital?.name)
    ? hospital.name
    : 'Cổng tuyển dụng'

  return (
    <header className="employer-header">
      <div className="employer-header-inner">
        <Link to="/" className="employer-brand">
          <span className="employer-logo" aria-hidden>
            <PlusOutlined />
          </span>
          <span>
            <span className="employer-name">{hospitalName}</span>
          </span>
        </Link>
        <Link to="/results" className="employer-results-link">
          <SoundOutlined aria-hidden />
          Kết quả tuyển dụng
        </Link>
      </div>
    </header>
  )
}
