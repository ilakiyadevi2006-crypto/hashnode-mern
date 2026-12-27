import { useState } from 'react'
import { Link, useSearchParams, useParams } from 'react-router-dom'
import { List, LayoutGrid, X } from 'lucide-react'
import useData from '../hooks/useData'
import PostList from '../components/post/PostList'

function Filtered({query}) {
  const data = useData('/posts?' + query)
  return <PostList data={data} filtered/>
}

export default function Feed({all}) {
  const {slug} = useParams()
  const [params] = useSearchParams()
  const [grid,setGrid] = useState(false)
  const search = params.get('search')?.trim()
  const query = new URLSearchParams()
  if (search) query.set('search', search)
  if (slug) query.set('tag', slug)
  return <>
    <section className="hero">
      <span className="folio">{slug ? 'Topic / Feed' : '01 / The developer space'}</span>
      <h1>{slug ? '#'+slug : <>Beyond <em>the code.</em></>}</h1>
      <p>{slug ? 'Published articles in this topic.' : 'Field notes, tutorials, and stories from developers.'}</p>
    </section>
    <div className="row heading">
      <h2>{search?'Search results':'Latest articles'}</h2>
      <div className="switch">
        <button aria-label="List view" aria-pressed={!grid} onClick={()=>setGrid(false)}><List/></button>
        <button aria-label="Grid view" aria-pressed={grid} onClick={()=>setGrid(true)}><LayoutGrid/></button>
      </div>
    </div>
    {(search || slug) && <div className="filters">
      {slug && <Link className="pill" to={search ? '/?search='+encodeURIComponent(search) : '/'}>#{slug}<X/></Link>}
      {search && <Link className="pill" to={slug?'/tag/'+slug:'/'}>“{search}”<X/></Link>}
    </div>}
    <div className={grid?'articles grid':'articles'}>
      {query.size ? <Filtered query={query}/> : <PostList data={all}/>}
    </div>
  </>
}
