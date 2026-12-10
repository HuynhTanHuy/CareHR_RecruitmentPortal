import { EnvironmentOutlined, SearchOutlined } from '@ant-design/icons'
import { Button, Input, Select } from 'antd'
import type { FormEvent } from 'react'

import { hasText } from '@/components/StateViews'

export function RecruitmentBanner({
  hospitalName,
  keyword,
  location,
  locationOptions,
  onKeywordChange,
  onLocationChange,
  onSearch,
}: {
  hospitalName?: string | null
  keyword: string
  location?: string
  locationOptions: string[]
  onKeywordChange: (value: string) => void
  onLocationChange: (value?: string) => void
  onSearch: () => void
}) {
  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    onSearch()
  }

  return (
    <section className="list-hero">
      <div className="list-hero-copy">
        <h1>Tin tuyển dụng</h1>
        <p>
          {hasText(hospitalName)
            ? `Tìm kiếm cơ hội nghề nghiệp tại ${hospitalName}`
            : 'Tìm kiếm cơ hội nghề nghiệp đang nhận hồ sơ'}
        </p>
      </div>
      <form className="recruit-search" onSubmit={handleSubmit}>
        <Input
          size="large"
          allowClear
          value={keyword}
          prefix={<SearchOutlined />}
          placeholder="Tên công việc, vị trí bạn muốn ứng tuyển ..."
          onChange={(e) => onKeywordChange(e.target.value)}
        />
        {locationOptions.length > 0 ? (
          <Select
            size="large"
            allowClear
            value={location}
            placeholder="Địa điểm làm việc"
            suffixIcon={<EnvironmentOutlined />}
            onChange={(value) => onLocationChange(value)}
            options={locationOptions.map((item) => ({
              value: item,
              label: item,
            }))}
          />
        ) : null}
        <Button
          type="primary"
          htmlType="submit"
          size="large"
          icon={<SearchOutlined />}
        >
          Tìm kiếm
        </Button>
      </form>
    </section>
  )
}
