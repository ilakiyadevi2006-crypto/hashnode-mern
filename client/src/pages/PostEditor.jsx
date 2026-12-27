import { useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowUpRight, Columns2, Eye, PenLine, Save, X } from 'lucide-react'
import State from '../components/State'
import MarkdownEditor from '../components/editor/MarkdownEditor'
import { ArticleBody } from './PostDetail'
import { validImage } from '../components/Avatar'
import useData from '../hooks/useData'
import useUnsaved from '../hooks/useUnsaved'
import DiscardDialog from '../components/DiscardDialog'
import api,{message} from '../api/axios'

export default function PostEditor({tags}){
  const {id} = useParams()
  const mine = useData(id==='new'?null:'/posts/mine')
  if(id==='new') return <Editor topics={tags}/>
  const post = mine.posts?.find(p=>p._id===id)
  return <State data={mine} empty={!post && <>This article is unavailable or belongs to another author.<Link to="/dashboard">Back to dashboard</Link></>}>
    {post && <Editor post={post} topics={tags}/>}
  </State>
}

const modes = [['Write',PenLine],['Preview',Eye],['Split View',Columns2]]
function Editor({post,topics}){
  const navigate = useNavigate()
  const [title,setTitle] = useState(post?.title || '')
  const [content,setContent] = useState(post?.content || '')
  const [cover,setCover] = useState(post?.coverImage || '')
  const [broken,setBroken] = useState('')
  const [tags,setTags] = useState(post?.tags.map(t=>t.name) || [])
  const [tag,setTag] = useState('')
  const [mode,setMode] = useState(()=>matchMedia('(max-width:760px)').matches?'Write':'Split View')
  const [error,setError] = useState('')
  const [busy,setBusy] = useState('')
  const current = JSON.stringify([title,content,cover,tags,tag])
  const initial = useRef(current)
  const {saved,blocker} = useUnsaved(initial.current!==current)
  const validCover = validImage(cover)
  function selected(){
    return [...new Set([...tags,...tag.split(',').map(t=>t.trim().toLowerCase()).filter(Boolean)])]
  }
  function add(existing){
    const next = existing ? [...tags,existing] : selected()
    if(next.length>20 || next.some(t=>t.length>64)) return setError('Choose up to 20 tags of 64 characters each.')
    setTags(next)
    if(!existing) setTag('')
    setError('')
  }
  async function save(status){
    if(busy) return
    const names = selected()
    if(!title.trim() || !content.trim()) return setError('Add a title and article content before saving.')
    if(!names.length || names.length>20 || names.some(t=>t.length>64)) return setError('Add 1–20 tags, up to 64 characters each.')
    if(cover && !validCover) return setError('Enter an HTTP or HTTPS cover image URL.')
    if(status==='draft' && post?.status==='published' && !window.confirm('Unpublish this article and return it to drafts?')) return
    setError('')
    setBusy(status)
    try {
      const body = {title,content,coverImage:cover.trim(),tags:names,status}
      if(post) await api.put('/posts/'+post._id,body)
      else await api.post('/posts',body)
      saved.current=true
      navigate('/dashboard',{replace:true,state:{notice:status==='draft'?'Draft saved.':'Article published.'}})
    }catch(e){
      setError(message(e))
      setBusy('')
    }
  }
  return <div className="editor">
    <DiscardDialog blocker={blocker}/>
    <div className="row editorTop">
      <Link className="back" to="/dashboard"><ArrowLeft/>Dashboard</Link>
      <div className="actions">
        <button disabled={!!busy} className="outline" onClick={()=>save('draft')}><Save/>{busy==='draft'?'Saving…':'Save as Draft'}</button>
        <button disabled={!!busy} className="btn" onClick={()=>save('published')}>{busy==='published'?'Publishing…':post?.status==='published'?'Update published':'Publish'}<ArrowUpRight/></button>
      </div>
    </div>
    {error && <p role="alert">{error}</p>}
    <fieldset className="panel inputs" disabled={!!busy}>
      <h1 className="folio">{post?'Edit article / '+post.status:'New article'}</h1>
      <input className="titleField" aria-label="Article title" placeholder="Article title" maxLength={300} value={title} onChange={e=>setTitle(e.target.value)}/>
      <div className="metadata">
        <div><label>Cover image URL<input type="url" value={cover} onChange={e=>setCover(e.target.value)} placeholder="https://… (optional)"/></label>
          {validCover && (broken===cover ? <small>Image unavailable</small> :
            <img className="thumbnail" alt="Cover preview" src={cover} referrerPolicy="no-referrer" onError={()=>setBroken(cover)}/>)}
        </div>
        <div><label htmlFor="tag">Tags</label><div className="tagInput">
          <input id="tag" list="topics" value={tag} placeholder="Select or type a tag" onChange={e=>setTag(e.target.value)}
            onKeyDown={e=>{if(!e.nativeEvent.isComposing && ['Enter',','].includes(e.key)){e.preventDefault();add()}}}/>
          <button className="outline" onClick={()=>add()}>Add</button>
          <datalist id="topics">{topics.tags?.filter(t=>!tags.includes(t.name)).map(t=><option value={t.name} key={t._id}/>)}</datalist>
        </div>
        {topics.error && <button onClick={topics.retry}>Reload existing tags</button>}
        <div className="tagChoices">{topics.tags?.filter(t=>!tags.includes(t.name) && t.name.includes(tag.trim().toLowerCase())).slice(0,4).map(t=>
          <button key={t._id} onClick={()=>{add(t.name);setTag('')}}>+ {t.name}</button>)}</div>
        <div className="pills">{tags.map(t=><button key={t} className="pill" aria-label={'Remove '+t} onClick={()=>setTags(tags.filter(name=>name!==t))}>#{t}<X/></button>)}</div>
        </div>
      </div>
      <div className="row modes">
        <div>{modes.map(([name,Icon])=><button key={name} aria-pressed={mode===name} onClick={()=>setMode(name)}><Icon/>{name}</button>)}</div>
        <small>{content.trim()?content.trim().split(/\s+/).length:0} words</small>
      </div>
      <div className={mode==='Split View'?'writing split':'writing'}>
        {mode!=='Preview' && <MarkdownEditor value={content} onChange={setContent}/>}
        {mode!=='Write' && <section className="proof" aria-label="Live preview">
          <span className="folio">Preview</span>
          {title && <h2>{title}</h2>}
          {content?<ArticleBody content={content}/>:<p>Your formatted article will appear here.</p>}
        </section>}
      </div>
    </fieldset>
  </div>
}
