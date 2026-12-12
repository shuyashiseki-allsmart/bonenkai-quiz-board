import { useState, type FormEvent } from 'react'
import type { User } from 'firebase/auth'

type AdminLoginProps = {
  user: User | null
  hostEmails: string[]
  loading: boolean
  error?: string | null
  onSignIn: (email: string, password: string) => void
  onSignOut: () => void
  onResendVerification: () => void
  onRefreshVerification: () => void
}

export function AdminLogin({
  user,
  hostEmails,
  loading,
  error,
  onSignIn,
  onSignOut,
  onResendVerification,
  onRefreshVerification,
}: AdminLoginProps) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    onSignIn(email.trim(), password)
  }

  return (
    <main className="player-shell">
      <section className="entry-card admin-login-card">
        <div className="entry-icon">鍵</div>
        <p className="eyebrow">HOST ACCESS</p>
        <h1>司会者ログイン</h1>
        {loading ? (
          <p className="entry-lead">ログイン状態を確認しています…</p>
        ) : hostEmails.length === 0 ? (
          <p className="login-notice" role="alert">
            VITE_HOST_EMAILS が設定されていません。アプリの環境設定を確認してください。
          </p>
        ) : user && !hostEmails.includes(user.email?.toLowerCase() ?? '') ? (
          <>
            <p className="login-notice" role="alert">
              このアカウントには司会者権限がありません。ログアウト後、司会者権限が付与されているメールアドレス・パスワードを入力してください。
            </p>
            <button type="button" className="primary-button" onClick={onSignOut}>
              ログアウトして別のアカウントでログイン
            </button>
          </>
        ) : user && !user.emailVerified ? (
          <>
            <p className="entry-lead">
              {user.email} のメールアドレス確認が必要です。確認メールのリンクを開いてください。
            </p>
            <button type="button" className="primary-button" onClick={onResendVerification}>
              確認メールを再送信
            </button>
            <button type="button" className="outline-button verification-refresh" onClick={onRefreshVerification}>
              確認済み、状態を更新
            </button>
            <button type="button" className="small-link login-signout" onClick={onSignOut}>
              ログアウト
            </button>
          </>
        ) : user ? (
          <p className="entry-lead">司会者としてログインしています。</p>
        ) : (
          <form className="admin-login-form" autoComplete="off" onSubmit={handleSubmit}>
            <label htmlFor="host-email">メールアドレス</label>
            <input
              id="host-email"
              type="email"
              autoComplete="off"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
            <label htmlFor="host-password">パスワード</label>
            <input
              id="host-password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
            <button className="primary-button" type="submit">
              ログイン
            </button>
          </form>
        )}
        {error && <p className="login-error" role="alert">{error}</p>}
      </section>
    </main>
  )
}
