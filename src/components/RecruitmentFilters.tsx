import { FilterOutlined } from '@ant-design/icons'
import { Button, Checkbox, Collapse, Drawer, InputNumber } from 'antd'
import { useState, type ReactNode } from 'react'

import {
  EXPERIENCE_FILTER_OPTIONS,
  SALARY_FILTER_OPTIONS,
} from '@/utils/jobs'

type Option = { value: string; label: string }

function FilterGroup({
  title,
  options,
  selected,
  onChange,
  extra,
}: {
  title: string
  options: Option[]
  selected: string[]
  onChange: (next: string[]) => void
  extra?: ReactNode
}) {
  if (options.length === 0 && !extra) return null

  return (
    <div className="filter-group">
      {title ? <p className="filter-group-title">{title}</p> : null}
      <label className="filter-check">
        <Checkbox
          checked={selected.length === 0}
          onChange={() => onChange([])}
        />
        Tất cả
      </label>
      {options.map((option) => {
        const checked = selected.includes(option.value)
        return (
          <label key={option.value} className="filter-check">
            <Checkbox
              checked={checked}
              onChange={(event) => {
                if (event.target.checked) {
                  onChange([...selected, option.value])
                } else {
                  onChange(selected.filter((item) => item !== option.value))
                }
              }}
            />
            {option.label}
          </label>
        )
      })}
      {extra}
    </div>
  )
}

export function RecruitmentFilters({
  showSalary,
  showExperience,
  positionOptions,
  workTypeOptions,
  workModeOptions,
  locationOptions,
  salaries,
  salaryFrom,
  salaryTo,
  experiences,
  positions,
  workTypes,
  workModes,
  location,
  onSalariesChange,
  onSalaryRangeChange,
  onExperiencesChange,
  onPositionsChange,
  onWorkTypesChange,
  onWorkModesChange,
  onLocationChange,
  onClear,
}: {
  showSalary: boolean
  showExperience: boolean
  positionOptions: Option[]
  workTypeOptions: Option[]
  workModeOptions: Option[]
  locationOptions: Option[]
  salaries: string[]
  salaryFrom?: number
  salaryTo?: number
  experiences: string[]
  positions: string[]
  workTypes: string[]
  workModes: string[]
  location?: string
  onSalariesChange: (next: string[]) => void
  onSalaryRangeChange: (from?: number, to?: number) => void
  onExperiencesChange: (next: string[]) => void
  onPositionsChange: (next: string[]) => void
  onWorkTypesChange: (next: string[]) => void
  onWorkModesChange: (next: string[]) => void
  onLocationChange: (next?: string) => void
  onClear: () => void
}) {
  const [open, setOpen] = useState(false)
  const hasAny =
    showSalary
    || showExperience
    || positionOptions.length > 0
    || workTypeOptions.length > 0
    || workModeOptions.length > 0
    || locationOptions.length > 0

  if (!hasAny) return null

  const activeCount =
    salaries.length
    + (salaryFrom != null || salaryTo != null ? 1 : 0)
    + experiences.length
    + positions.length
    + workTypes.length
    + workModes.length
    + (location ? 1 : 0)

  const panel = (
    <div className="filter-panel">
      <div className="filter-panel-head">
        <strong>
          <FilterOutlined /> Lọc nâng cao
        </strong>
        <button type="button" className="filter-clear" onClick={onClear}>
          Xóa tất cả
        </button>
      </div>
      <Collapse
        ghost
        defaultActiveKey={[
          'salary',
          'experience',
          'position',
          'workType',
          'workMode',
          'location',
        ]}
        items={[
          showSalary
            ? {
                key: 'salary',
                label: 'Mức lương',
                children: (
                  <FilterGroup
                    title=""
                    options={[...SALARY_FILTER_OPTIONS]}
                    selected={salaries}
                    onChange={onSalariesChange}
                    extra={
                      <div className="filter-salary-range">
                        <InputNumber
                          min={0}
                          placeholder="Từ"
                          value={salaryFrom}
                          onChange={(value) =>
                            onSalaryRangeChange(
                              value == null ? undefined : Number(value),
                              salaryTo,
                            )
                          }
                        />
                        <span>–</span>
                        <InputNumber
                          min={0}
                          placeholder="Đến"
                          value={salaryTo}
                          onChange={(value) =>
                            onSalaryRangeChange(
                              salaryFrom,
                              value == null ? undefined : Number(value),
                            )
                          }
                        />
                        <span>triệu</span>
                      </div>
                    }
                  />
                ),
              }
            : null,
          showExperience
            ? {
                key: 'experience',
                label: 'Kinh nghiệm làm việc',
                children: (
                  <FilterGroup
                    title=""
                    options={[...EXPERIENCE_FILTER_OPTIONS]}
                    selected={experiences}
                    onChange={onExperiencesChange}
                  />
                ),
              }
            : null,
          {
            key: 'position',
            label: 'Chức vụ',
            children: (
              <FilterGroup
                title=""
                options={positionOptions}
                selected={positions}
                onChange={onPositionsChange}
              />
            ),
          },
          workTypeOptions.length > 0
            ? {
                key: 'workType',
                label: 'Loại hình làm việc',
                children: (
                  <FilterGroup
                    title=""
                    options={workTypeOptions}
                    selected={workTypes}
                    onChange={onWorkTypesChange}
                  />
                ),
              }
            : null,
          workModeOptions.length > 0
            ? {
                key: 'workMode',
                label: 'Hình thức làm việc',
                children: (
                  <FilterGroup
                    title=""
                    options={workModeOptions}
                    selected={workModes}
                    onChange={onWorkModesChange}
                  />
                ),
              }
            : null,
          locationOptions.length > 0
            ? {
                key: 'location',
                label: 'Địa điểm làm việc',
                children: (
                  <FilterGroup
                    title=""
                    options={locationOptions}
                    selected={location ? [location] : []}
                    onChange={(next) =>
                      onLocationChange(
                        next.length > 0 ? next[next.length - 1] : undefined,
                      )
                    }
                  />
                ),
              }
            : null,
        ].filter((item) => item != null)}
      />
    </div>
  )

  return (
    <>
      <div className="filter-desktop">{panel}</div>
      <div className="filter-mobile">
        <Button icon={<FilterOutlined />} onClick={() => setOpen(true)}>
          Bộ lọc{activeCount > 0 ? ` (${activeCount})` : ''}
        </Button>
        <Drawer
          title="Lọc nâng cao"
          placement="left"
          open={open}
          onClose={() => setOpen(false)}
          extra={
            <button type="button" className="filter-clear" onClick={onClear}>
              Xóa tất cả
            </button>
          }
        >
          {panel}
        </Drawer>
      </div>
    </>
  )
}
