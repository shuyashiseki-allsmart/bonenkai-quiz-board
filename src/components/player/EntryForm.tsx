import { useState } from 'react'

type EntryFormProps = {
  onRegister: (name: string) => void
}

export function EntryForm({ onRegister }: EntryFormProps) {
  const [name, setName] = useState('')
  const trimmed = name.trim()

  return (
    <main className="player-shell">
      <section className="entry-card">
        <div className="entry-icon">!</div>
        <p className="eyebrow">BONENKAI QUIZ</p>
        <h1>クイズに参加</h1>
        <p className="entry-lead">ニックネームを入力して、さっそく参加しましょう。</p>
        <label htmlFor="nickname">ニックネーム</label>
        <div className="input-wrap">
          <input
            id="nickname"
            value={name}
            maxLength={15}
            placeholder="例：しせき"
            onChange={(event) => setName(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' && trimmed) onRegister(trimmed)
            }}
          />
          <span>{name.length}/15</span>
        </div>
        <button
          className="primary-button"
          type="button"
          disabled={!trimmed}
          onClick={() => onRegister(trimmed)}
        >
          クイズに参加する
        </button>
      </section>
    </main>
  )
}
