import { Link } from 'react-router-dom'
import TagPill from './TagPill'

export function Byline({post}) {
  const author = post.author?.name || 'Unknown author'
  const date = post.publishedAt || post.createdAt
  return <div className="byline">
    <b>{author.split(/\s+/).slice(0,2).map(word=>word[0]).join('').toUpperCase()}
      {post.author?.avatarUrl && <img src={post.author.avatarUrl} alt="" onError={e=>e.target.hidden=true}/>}
    </b>
    <strong>{post.author?._id ? <Link to={'/profile/'+post.author._id}>{author}</Link> : author}</strong><time dateTime={date}>{new Date(date).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})}</time>
  </div>
}
export function Cover({post}) {
  return <div className="cover">
    {post.coverImage && <img src={post.coverImage} alt="" onError={e=>e.target.hidden=true}/>}
  </div>
}
export default function PostCard({post}) {
  const url = '/post/'+post.slug
  return <article className="card panel lift">
    <div className="summary">
      <Byline post={post}/>
      <h3><Link to={url}>{post.title}</Link></h3>
      <p>{(post.excerpt || post.content).split('\n\n')[0].replace(/[`#*_]/g,'')}</p>
      <div className="pills">{post.tags.map(t => <TagPill key={t._id} tag={t}/>)}</div>
    </div>
    <Link to={url} tabIndex={-1} aria-hidden="true"><Cover post={post}/></Link>
  </article>
}

