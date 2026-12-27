import { useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { PenLine, Trash2, Plus, Files, Globe, FilePenLine } from 'lucide-react'
import useAuth from '../hooks/useAuth'
import useData from '../hooks/useData'
import State from '../components/State'
import TagPill from '../components/post/TagPill'
import api,{message} from '../api/axios'

const filters = [['all','All Posts',Files],['published','Published',Globe],['draft','Drafts',FilePenLine]]
export default function Dashboard(){
  const {user} = useAuth()
  const data = useData('/posts/mine')
  const [filter,setFilter] = useState('all')
  const [target,setTarget] = useState(null)
  const [busy,setBusy] = useState(false)
  const [error,setError] = useState('')
  const location = useLocation()
  const [notice,setNotice] = useState(location.state?.notice)
  const modal = useRef()
  const posts = [...(data.posts || [])].sort((a,b)=>b.updatedAt.localeCompare(a.updatedAt))
  const matching = key=>posts.filter(p=>key==='all'||p.status===key)
  const shown = matching(filter)
  async function remove(){
    setBusy(true)
    try {
      await api.delete('/posts/'+target._id)
      modal.current.close()
      setNotice('Article deleted.')
      data.retry()
    } catch(e){setError(message(e))}
    finally {setBusy(false)}
  }
  return <>
    <section className="hero welcome">
      <span className="folio">03 / Private workspace</span>
      <h1>Welcome, <em>{user.name.split(/\s+/)[0]}.</em></h1>
      <Link className="btn" to="/editor/new"><Plus/>Create New Article</Link>
    </section>
    {notice && <p className="feedback" role="status">{notice}</p>}
    <State data={data}>
      <div className="counts">{filters.map(([key,label,Icon])=>
        <button key={key} aria-pressed={filter===key} onClick={()=>setFilter(key)}>
          <Icon/><span>{label}</span><strong>{matching(key).length}</strong>
        </button>)}</div>
      <div className="row heading"><h2>Your articles</h2><small>Last updated</small></div>
      {!shown.length && <section className="panel blank"><FilePenLine/>
        <h3>{posts.length ? 'No articles in this view' : 'Your first page is waiting.'}</h3>
        <p>{posts.length ? 'Choose another filter or start a new piece.' : 'Start with a draft. Only you can read it until you publish.'}</p>
        <Link className="more" to="/editor/new">Write an article <PenLine/></Link>
      </section>}
      {shown.map(p=><article className="panel entry" key={p._id}>
        <div><span className={'badge '+p.status}>{p.status}</span>
          <h3><Link to={p.status==='draft'?'/editor/'+p._id:'/post/'+p.slug}>{p.title}</Link></h3>
          <div className="pills">{p.tags.map(t=><TagPill key={t._id} tag={t}/>)}</div>
        </div>
        <div className="manage"><small>Updated {new Date(p.updatedAt).toLocaleString()}</small>
          <div><Link className="outline" to={'/editor/'+p._id}><PenLine/>Edit</Link>
          <button className="outline danger" onClick={()=>{setTarget(p);setError('');modal.current.showModal()}}><Trash2/>Delete</button></div>
        </div>
      </article>)}
    </State>
    <dialog className="confirm panel" ref={modal} aria-labelledby="deleteTitle" onCancel={e=>{if(busy)e.preventDefault()}}>
      <h2 id="deleteTitle">Delete this article?</h2>
      <p>“{target?.title}” will be permanently deleted.</p>
      {error && <p role="alert">{error}</p>}
      <div className="row"><button className="outline" disabled={busy} onClick={()=>modal.current.close()}>Cancel</button>
      <button className="btn destructive" disabled={busy} onClick={remove}>{busy?'Deleting…':'Delete article'}</button></div>
    </dialog>
  </>
}
