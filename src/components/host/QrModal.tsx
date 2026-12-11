import { QRCodeSVG } from 'qrcode.react'

type QrModalProps = {
  open: boolean
  onClose: () => void
}

export function QrModal({ open, onClose }: QrModalProps) {
  if (!open) return null
  const url = `${window.location.origin}/`

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={onClose}>
      <section
        className="qr-modal"
        role="dialog"
        aria-modal="true"
        aria-label="参加者URL"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <button className="modal-close" type="button" onClick={onClose} aria-label="閉じる">×</button>
        <p className="eyebrow">参加者専用URL</p>
        <h2>スマートフォンで読み取る</h2>
        <div className="qr-frame">
          <QRCodeSVG value={url} size={220} level="M" marginSize={1} />
        </div>
        <div className="url-box">
          <span>{url}</span>
          <button type="button" onClick={() => navigator.clipboard.writeText(url)}>コピー</button>
        </div>
      </section>
    </div>
  )
}
