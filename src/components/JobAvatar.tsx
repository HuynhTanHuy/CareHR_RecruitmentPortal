import { avatarColor, avatarLetter } from '@/utils/jobs'

export function JobAvatar({ title }: { title: string }) {
  const color = avatarColor(title)
  return (
    <span
      className="job-avatar"
      style={{ background: color.bg, color: color.fg }}
      aria-hidden
    >
      {avatarLetter(title)}
    </span>
  )
}
