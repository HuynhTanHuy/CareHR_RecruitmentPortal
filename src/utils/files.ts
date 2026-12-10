import {
  ALLOWED_UPLOAD_EXTENSIONS,
  MAX_UPLOAD_BYTES,
} from '@/models/publicRecruitment'

export interface SelectedFile {
  id: string
  file: File
}

export function createSelectedFile(file: File): SelectedFile {
  return {
    id: `${file.name}-${file.size}-${file.lastModified}-${crypto.randomUUID()}`,
    file,
  }
}

export function validateUploadFile(file: File): string | null {
  const ext = file.name.includes('.')
    ? `.${file.name.split('.').pop()!.toLowerCase()}`
    : ''
  if (
    !ALLOWED_UPLOAD_EXTENSIONS.includes(
      ext as (typeof ALLOWED_UPLOAD_EXTENSIONS)[number],
    )
  ) {
    return 'Chỉ chấp nhận file PDF, DOC, DOCX, JPG, JPEG, PNG.'
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return 'Dung lượng mỗi file không được vượt quá 20MB.'
  }
  return null
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}
