import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../supabase'

const MAX_LENGTH = 500

export default function Timeline({ profile }) {
  const [posts, setPosts] = useState([])
  const [body, setBody] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [invite, setInvite] = useState('')

  const fetchPosts = useCallback(async () => {
    const { data, error } = await supabase
      .from('posts')
      .select('id, body, created_at, author_id, profiles(display_name)')
      .order('created_at', { ascending: false })
      .limit(100)
    if (error) setError('投稿を読み込めませんでした：' + error.message)
    else setPosts(data)
  }, [])

  useEffect(() => {
    fetchPosts()
    // 誰かが投稿・削除したら自動で読み直す
    const channel = supabase
      .channel('posts-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'posts' }, () => fetchPosts())
      .subscribe()
    return () => {
      supabase.removeChannel(channel)
    }
  }, [fetchPosts])

  async function handlePost(e) {
    e.preventDefault()
    const text = body.trim()
    if (!text) return
    setBusy(true)
    setError('')
    const { error } = await supabase.from('posts').insert({ body: text })
    if (error) setError('投稿できませんでした：' + error.message)
    else {
      setBody('')
      fetchPosts()
    }
    setBusy(false)
  }

  async function handleDelete(id) {
    if (!window.confirm('この投稿を削除しますか？')) return
    const { error } = await supabase.from('posts').delete().eq('id', id)
    if (error) setError('削除できませんでした：' + error.message)
    else fetchPosts()
  }

  async function handleInvite() {
    const { data, error } = await supabase.rpc('create_invite')
    if (error) setError('招待コードを発行できませんでした：' + error.message)
    else setInvite(data)
  }

  return (
    <div>
      <form onSubmit={handlePost} className="card form">
        <textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder={`${profile.display_name}さん、いまどうしてる？`}
          maxLength={MAX_LENGTH}
          rows={3}
        />
        <div className="row">
          <span className="muted small">{body.length} / {MAX_LENGTH}</span>
          <button type="submit" disabled={busy || !body.trim()}>投稿</button>
        </div>
      </form>

      {error && <p className="error">{error}</p>}

      <ul className="posts">
        {posts.map((p) => (
          <li key={p.id} className="card post">
            <div className="row">
              <strong>{p.profiles?.display_name ?? '（退会したメンバー）'}</strong>
              <span className="muted small">{new Date(p.created_at).toLocaleString('ja-JP')}</span>
            </div>
            <p className="body">{p.body}</p>
            {p.author_id === profile.id && (
              <button className="link small" onClick={() => handleDelete(p.id)}>削除</button>
            )}
          </li>
        ))}
        {posts.length === 0 && <p className="muted">まだ投稿がありません。</p>}
      </ul>

      <div className="card">
        <div className="row">
          <span>友だちを招待する</span>
          <button onClick={handleInvite}>招待コードを発行</button>
        </div>
        {invite && (
          <p className="notice">
            招待コード：<code>{invite}</code>（7日間有効・1回限り）
          </p>
        )}
      </div>
    </div>
  )
}
