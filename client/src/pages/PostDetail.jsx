import { Link, useParams } from 'react-router-dom'
import Markdown from 'react-markdown'
import { PrismLight as Highlight } from 'react-syntax-highlighter'
import theme from 'react-syntax-highlighter/dist/esm/styles/prism/one-dark'
import js from 'react-syntax-highlighter/dist/esm/languages/prism/javascript'
import jsx from 'react-syntax-highlighter/dist/esm/languages/prism/jsx'
import python from 'react-syntax-highlighter/dist/esm/languages/prism/python'
import css from 'react-syntax-highlighter/dist/esm/languages/prism/css'
import bash from 'react-syntax-highlighter/dist/esm/languages/prism/bash'
import json from 'react-syntax-highlighter/dist/esm/languages/prism/json'
import markup from 'react-syntax-highlighter/dist/esm/languages/prism/markup'
import useData from '../hooks/useData'
import State from '../components/State'
import { Byline, Cover } from '../components/post/PostCard'
import { useState } from 'react'
import { Copy, Check, ArrowLeft } from 'lucide-react'
import TagPill from '../components/post/TagPill'

for (const [name, grammar] of Object.entries({javascript:js,jsx,python,css,bash,json,markup})) {
  Highlight.registerLanguage(name, grammar)
}
function Pre({children}) {
  const language = children?.props?.className?.match(/language-([\w-]+)/)?.[1]
  const [label,setLabel] = useState('Copy')
  const source = String(children.props.children)
  async function copy() {
    try {
      await navigator.clipboard.writeText(source)
      setLabel('Copied')
    } catch { setLabel('Select code manually') }
    setTimeout(()=>setLabel('Copy'),2200)
  }
  return <div className="code">
    <div className="row">{language || 'Text'}<button onClick={copy} aria-live="polite">{label==='Copied'?<Check/>:<Copy/>}{label}</button></div>
    {language ? <Highlight tabIndex={0} language={language} style={theme}>{source}</Highlight> : <pre tabIndex={0}>{children}</pre>}
  </div>
}
function InlineImage({src,alt}) {
  const [broken,setBroken] = useState('')
  if (!src || src===broken) return <span>{alt || 'Image unavailable'}</span>
  return <img src={src} alt={alt || ''} loading="lazy" referrerPolicy="no-referrer" onError={()=>setBroken(src)}/>
}
export function ArticleBody({content}) {
  return <div className="prose"><Markdown skipHtml components={{pre:Pre,img:InlineImage}}>{content}</Markdown></div>
}
export default function PostDetail() {
  const {slug} = useParams()
  const data = useData('/posts/'+encodeURIComponent(slug))
  const {post} = data
  return <div className="reader"><Link className="back" to="/"><ArrowLeft/>Back to feed</Link>
    <State data={data}>{post && <article className="panel">
      <h1>{post.title}</h1><Byline post={post}/>
      <div className="pills">{post.tags.map(t=><TagPill tag={t} key={t._id}/>)}</div>
      {post.coverImage && <Cover post={post}/>}
      <ArticleBody content={post.content}/>
    </article>}</State>
  </div>
}



