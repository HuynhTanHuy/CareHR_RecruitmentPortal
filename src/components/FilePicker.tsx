import { InboxOutlined } from '@ant-design/icons'
import { App, Button, Upload } from 'antd'

import type { SelectedFile } from '@/utils/files'
import {
  createSelectedFile,
  formatFileSize,
  validateUploadFile,
} from '@/utils/files'

const ACCEPT = '.pdf,.doc,.docx,.jpg,.jpeg,.png'

export function FilePicker({
  label,
  hint,
  files,
  onChange,
  multiple,
  disabled,
  variant = 'default',
}: {
  label: string
  hint: string
  files: SelectedFile[]
  onChange: (files: SelectedFile[]) => void
  multiple?: boolean
  disabled?: boolean
  variant?: 'default' | 'hero' | 'row'
}) {
  const { message } = App.useApp()

  function addFile(file: File) {
    const error = validateUploadFile(file)
    if (error) {
      void message.error(error)
      return Upload.LIST_IGNORE
    }
    const next = createSelectedFile(file)
    onChange(multiple ? [...files, next] : [next])
    return false
  }

  const list = files.length > 0 ? (
    <ul className="file-picked-list">
      {files.map((item) => (
        <li key={item.id}>
          <span>
            {item.file.name}
            <em>{formatFileSize(item.file.size)}</em>
          </span>
          <button
            type="button"
            className="file-remove"
            disabled={disabled}
            onClick={() =>
              onChange(files.filter((file) => file.id !== item.id))
            }
          >
            Xóa
          </button>
        </li>
      ))}
    </ul>
  ) : null

  if (variant === 'hero') {
    return (
      <div className={`file-hero${files.length > 0 ? ' is-ready' : ''}`}>
        <Upload.Dragger
          accept={ACCEPT}
          multiple={multiple}
          showUploadList={false}
          disabled={disabled}
          beforeUpload={addFile}
        >
          {files.length > 0 ? (
            <div className="file-hero-ready">
              <span className="file-hero-check" aria-hidden>
                ✓
              </span>
              <p>
                <strong>Tải CV của bạn</strong>
              </p>
              <p className="field-hint">{hint}</p>
            </div>
          ) : (
            <div>
              <p className="file-hero-icon">
                <InboxOutlined />
              </p>
              <p>
                <strong>Tải CV của bạn</strong>
              </p>
              <p className="field-hint">{hint}</p>
            </div>
          )}
        </Upload.Dragger>
        {list}
      </div>
    )
  }

  if (variant === 'row') {
    return (
      <div className="file-row">
        <div className="file-row-copy">
          <strong>{label}</strong>
          <p className="field-hint">{hint}</p>
          {list}
        </div>
        <Upload
          accept={ACCEPT}
          multiple={multiple}
          showUploadList={false}
          disabled={disabled}
          beforeUpload={addFile}
        >
          <Button disabled={disabled}>Chọn file</Button>
        </Upload>
      </div>
    )
  }

  return (
    <div className="file-picker">
      <Upload
        accept={ACCEPT}
        multiple={multiple}
        showUploadList={false}
        disabled={disabled}
        beforeUpload={addFile}
      >
        <Button disabled={disabled}>{label}</Button>
      </Upload>
      <p className="field-hint">{hint}</p>
      {list ?? <p className="file-empty">Chưa chọn file.</p>}
    </div>
  )
}
