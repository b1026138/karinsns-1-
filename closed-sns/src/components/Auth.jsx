import { useState } from 'react'
import { supabase, appUrl } from '../supabase'

export default function Auth() {
  const [mode, setMode] = useState('login') // 'login' | 'signup'
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    setMessage('')

    if (mode === 'signup') {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { emailRedirectTo: appUrl },
      })
      if (error) setError(error.message)
      else if (!data.session) setMessage('確認メールを送りました。メール内のリンクを開いてからログインしてください。')
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) setError('メールアドレスかパスワードが正しくありません。')
    }
    setBusy(false)
  }

  return (
    <div className="card narrow">
      <h2>{mode === 'login' ? 'ログイン' : 'アカウント作成'}</h2>
      <form onSubmit={handleSubmit} className="form">
        <label>
          メールアドレス
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </label>
        <label>
          パスワード（6文字以上）
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} minLength={6} required />
        </label>
        <button type="submit" disabled={busy}>
          {mode === 'login' ? 'ログイン' : '登録する'}
        </button>
      </form>
      {message && <p className="notice">{message}</p>}
      {error && <p className="error">{error}</p>}
      <p className="muted small">
        {mode === 'login' ? 'はじめての方は ' : 'アカウントをお持ちの方は '}
        <button className="link" onClick={() => { setMode(mode === 'login' ? 'signup' : 'login'); setError(''); setMessage('') }}>
          {mode === 'login' ? 'アカウント作成' : 'ログイン'}
        </button>
      </p>
      <p className="muted small">アカウント作成後、招待コードを入力すると参加できます。</p>
    </div>
  )
}
