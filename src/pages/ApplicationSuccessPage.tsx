import { CheckCircleFilled, FileTextOutlined } from '@ant-design/icons'
import { Button, message } from 'antd'
import { useState } from 'react'
import { Link, useSearch } from '@tanstack/react-router'

import { downloadPublicRegistrationForm } from '@/api/publicRecruitment'
import { usePublicCatalogs } from '@/hooks/usePublicRecruitment'
import { formatDisplayDateTime } from '@/utils/datetime'
import { loadJobListSearch } from '@/utils/listSearchStorage'
import { hasText } from '@/components/StateViews'
import { recruitmentMethodDisplay } from '@/models/publicRecruitment'

export function ApplicationSuccessPage() {
  const {
    trackingCode,
    submittedAt,
    batchPositionId,
    publicAccessToken,
    positionTitle,
    hospitalName,
    methodCode,
  } = useSearch({
    from: '/application-success',
  })
  const catalogsQuery = usePublicCatalogs()
  const [downloading, setDownloading] = useState(false)
  const hasCode = Boolean(trackingCode?.trim())
  const submittedLabel = formatDisplayDateTime(submittedAt)
  const methodName =
    catalogsQuery.data?.recruitmentMethods.find((x) => x.code === methodCode)?.name
    || recruitmentMethodDisplay(methodCode)

  async function handleDownload() {
    if (!publicAccessToken) return
    setDownloading(true)
    try {
      await downloadPublicRegistrationForm(
        publicAccessToken,
        `PhieuDangKy_${trackingCode ?? 'hoso'}.pdf`,
      )
    } catch (err) {
      message.error(err instanceof Error ? err.message : 'Không tải được phiếu PDF.')
    } finally {
      setDownloading(false)
    }
  }

  return (
    <div className="page-width apply-page">
      <div className="apply-page-head">
        <div>
          <h1>Đã gửi phiếu đăng ký dự tuyển</h1>
        </div>
        <Link to="/" search={loadJobListSearch()} className="apply-back">
          Quay lại tin tuyển dụng
        </Link>
      </div>

      <div className="apply-success-card">
        <div className="apply-success-icon" aria-hidden>
          <FileTextOutlined />
          <CheckCircleFilled />
        </div>
        {hasCode ? (
          <>
            <h2>Đã gửi hồ sơ</h2>
            <p>
              Phiếu đăng ký dự tuyển của Ông/Bà đã được gửi đến bệnh viện. Đây
              là bước đăng ký theo thông báo tuyển dụng, chưa phải hoàn thiện hồ
              sơ sau khi trúng tuyển. Kết quả sơ tuyển và tuyển dụng sẽ được
              thông báo theo hình thức đã công bố.
            </p>
            <div className="apply-success-meta">
              <div>
                <span>Mã hồ sơ</span>
                <strong>{trackingCode}</strong>
              </div>
              {hasText(submittedLabel) ? (
                <div>
                  <span>Thời gian nộp</span>
                  <strong>{submittedLabel}</strong>
                </div>
              ) : null}
              {hasText(positionTitle) ? (
                <div>
                  <span>Vị trí việc làm</span>
                  <strong>{positionTitle}</strong>
                </div>
              ) : null}
              {hasText(hospitalName) ? (
                <div>
                  <span>Đơn vị dự tuyển</span>
                  <strong>{hospitalName}</strong>
                </div>
              ) : null}
              {hasText(methodName) ? (
                <div>
                  <span>Phương thức tuyển dụng</span>
                  <strong>{methodName}</strong>
                </div>
              ) : null}
              <div>
                <span>Trạng thái hồ sơ</span>
                <strong>Đã gửi hồ sơ</strong>
              </div>
            </div>
            <div className="apply-success-actions">
              {publicAccessToken ? (
                <Button size="large" loading={downloading} onClick={() => void handleDownload()}>
                  Tải phiếu đăng ký (PDF)
                </Button>
              ) : null}
              <Link to="/" search={loadJobListSearch()}>
                <Button size="large">Quay lại danh sách tin tuyển dụng</Button>
              </Link>
              {batchPositionId ? (
                <Link
                  to="/jobs/$batchPositionId"
                  params={{ batchPositionId }}
                >
                  <Button type="primary" size="large">
                    Xem chi tiết tin tuyển dụng
                  </Button>
                </Link>
              ) : null}
            </div>
          </>
        ) : (
          <>
            <h2>Không có mã hồ sơ để hiển thị</h2>
            <p>
              Trang này chỉ hiển thị sau khi gửi hồ sơ thành công. Nếu bạn vừa
              nộp hồ sơ, vui lòng không đóng trang kết quả.
            </p>
            <div className="apply-success-actions">
              <Link to="/" search={loadJobListSearch()}>
                <Button type="primary" size="large">
                  Về danh sách tin tuyển dụng
                </Button>
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
