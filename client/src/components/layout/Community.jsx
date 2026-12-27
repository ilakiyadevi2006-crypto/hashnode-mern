import { Link, useLocation, useMatch } from 'react-router-dom'
import { ArrowRight, TrendingUp, BookOpen, Users } from 'lucide-react'
import State from '../State'
import { TopicIcon } from '../post/TagPill'
import useAuth from '../../hooks/useAuth'

export default function Community({posts,tags}) {
  const {user} = useAuth()
  const active = useMatch('/post/:slug')
  const location = useLocation()
  const topics = [...(tags.tags || [])].sort((a,b)=>b.postCount-a.postCount).slice(0,5)
  const reads = (posts.posts || []).filter(p=>p.slug!==active?.params.slug)
    .map(p=>({...p,words:p.content.trim().split(/\s+/).length}))
    .sort((a,b)=>a.words-b.words).slice(0,3)
  return <aside className="community" aria-label="Community">
    {location.pathname!=='/tags' && <section className="panel">
      <h2><TrendingUp/>Top topics</h2>
      <State data={tags} empty={!topics.length && 'No topics yet'}>
        {topics.map(t=><Link className="topicRow" key={t._id} to={'/tag/'+t.slug}>
          <TopicIcon tag={t}/><strong>{t.name}</strong><small>{t.postCount} {t.postCount===1?'post':'posts'}</small>
        </Link>)}
        <Link className="more" to="/tags">Explore all tags <ArrowRight/></Link>
      </State>
    </section>}
    <section className="panel">
      <h2><BookOpen/>Quick reads</h2>
      <State data={posts} empty={!reads.length && 'No other articles yet'}>
        {reads.map((p,i)=><Link className="read" key={p._id} to={'/post/'+p.slug}>
          <b>0{i+1}</b><span>{p.title}<small>{p.author?.name} · {p.words} words</small></span>
        </Link>)}
      </State>
    </section>
    <section className="invite"><h2><Users/>{user?'Community':'Join the community'}</h2>
      <p>{user ? 'Explore the topics developers are writing about.' : 'Create a free account to join Hashnode.'}</p>
      <Link className="more" to={user?'/tags':'/register'}>{user?'Browse topics':'Create account'} <ArrowRight/></Link>
    </section>
  </aside>
}
