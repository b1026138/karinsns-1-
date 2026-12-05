import { useCallback, useEffect, useState } from 'react'
import { supabase } from './supabase'
import Auth from './components/Auth'
import Join from './components/Join'
import Timeline from './components/Timeline'

export default function App() {
  const [session, setSession] = useState(undefined) // undefined = 確認中
  const [profile, setProfile] = useState(undefined) // null = 未参加

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, s) => setSession(s))
    return () => subscription.unsubscribe()
  }, [])

  const userId = session?.user?.id

  const loadProfile = useCallback(async () => {
    if (!userId) return
    const { data } = await supabase
      .from('profiles')
      .select('id, display_name')
      .eq('id', userId)
      .maybeSingle()
    setProfile(data ?? null)
  }, [userId])

  useEffect(() => {
    if (!userId) {
      setProfile(undefined)
      return
    }
    loadProfile()
  }, [userId, loadProfile])

  let content
  if (session === undefined) content = <p className="muted">読み込み中…</p>
  else if (!session) content = <Auth />
  else if (profile === undefined) content = <p className="muted">読み込み中…</p>
  else if (profile === null) content = <Join onJoined={loadProfile} />
  else content = <Timeline profile={profile} />

  return (
    <div className="container">
      <header className="header">
        <h1>Closed SNS</h1>
        {session && (
          <div className="header-right">
            {profile && <span className="muted">{profile.display_name}</span>}
            <button className="link" onClick={() => supabase.auth.signOut()}>ログアウト</button>
          </div>
        )}
      </header>
      {content}
    </div>
  )
}
