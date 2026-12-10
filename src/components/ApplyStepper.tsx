const STEPS = [
  'Thông tin đăng ký',
  'Tài liệu đính kèm',
  'Xác nhận và cam kết',
  'Hoàn thành',
] as const

export function ApplyStepper({ current }: { current: 1 | 2 | 3 | 4 }) {
  return (
    <ol className="apply-steps" aria-label="Tiến trình nộp hồ sơ">
      {STEPS.map((label, index) => {
        const step = (index + 1) as 1 | 2 | 3 | 4
        const state =
          step < current ? 'is-done' : step === current ? 'is-active' : ''
        return (
          <li key={label} className={state}>
            <span className="apply-step-num" aria-hidden>
              {step < current ? '✓' : step}
            </span>
            <span className="apply-step-label">{label}</span>
          </li>
        )
      })}
    </ol>
  )
}
