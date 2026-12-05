import { useState } from 'react'
import { supabase } from '../supabase'

export default function Join({ onJoined }) {
  const [code, setCode] = useState('')
  const [name, setName] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    const { error } = await supabase.rpc('redeem_invite', { invite_code: code, name })
    if (error) {
      setError(
        error.message.includes('invalid invite code')
          ? '招待コードが無効です（使用済み・期限切れ・入力ミスの可能性があります）。'
          : '参加できませんでした：' + error.message
      )
      setBusy(false)
      return
    }
    await onJoined()
  }

  return (
    <div className="card narrow">
      <h2>招待コードで参加</h2>
      <p className="muted small">このSNSは招待制です。メンバーから受け取った招待コードを入力してください。</p>
      <form onSubmit={handleSubmit} className="form">
        <label>
          招待コード
          <input value={code} onChange={(e) => setCode(e.target.value)} required />
        </label>
        <label>
          表示名（30文字まで）
          <input value={name} onChange={(e) => setName(e.target.value)} maxLength={30} required />
        </label>
        <button type="submit" disabled={busy}>参加する</button>
      </form>
      {error && <p className="error">{error}</p>}
    </div>
  )
}
