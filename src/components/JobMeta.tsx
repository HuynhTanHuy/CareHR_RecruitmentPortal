import type { ReactNode } from 'react'

import { hasText } from '@/components/StateViews'

export function JobMetaItem({
  icon,
  children,
}: {
  icon: ReactNode
  children?: string | null
}) {
  if (!hasText(children)) return null
  return (
    <li className="job-meta-item">
      <span className="job-meta-icon">{icon}</span>
      <span>{children}</span>
    </li>
  )
}
