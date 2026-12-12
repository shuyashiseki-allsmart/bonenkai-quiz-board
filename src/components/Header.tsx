import { firebaseEnabled } from '../lib/firebase'

type HeaderProps = {
  isAdmin: boolean
  onViewChange: (isAdmin: boolean) => void
  onSignOut?: () => void
}

export function Header({ isAdmin, onViewChange, onSignOut }: HeaderProps) {
  return (
    <header className="app-header">
      <button className="brand" type="button" onClick={() => onViewChange(false)}>
        <span className="brand-mark">宴</span>
        <span>
          <strong>忘年会クイズ</strong>
          <small>QUIZ BOARD</small>
        </span>
      </button>
      <div className="header-actions">
        <span className={`mode-badge ${firebaseEnabled ? 'online' : 'demo'}`}>
          {firebaseEnabled ? 'リアルタイム接続' : 'デモモード'}
        </span>
        <button
          type="button"
          className="text-button"
          onClick={() => onViewChange(!isAdmin)}
        >
          {isAdmin ? '参加者画面へ' : '司会者画面へ'}
        </button>
        {isAdmin && onSignOut && (
          <button type="button" className="text-button" onClick={onSignOut}>
            ログアウト
          </button>
        )}
      </div>
    </header>
  )
}
