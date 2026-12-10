import {
  isDeclaredRecruitmentMethod,
  recruitmentMethodDisplay,
} from '@/models/publicRecruitment'

export function MethodBadge({
  code,
  label,
}: {
  code?: string | null
  label?: string | null
}) {
  const text = label?.trim() || recruitmentMethodDisplay(code)
  const declared = Boolean(label?.trim()) || isDeclaredRecruitmentMethod(code)
  return (
    <span className={declared ? 'job-method' : 'job-method is-missing'}>
      {text}
    </span>
  )
}
