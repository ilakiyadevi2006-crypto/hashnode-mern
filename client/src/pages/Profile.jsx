import { Link, useParams } from 'react-router-dom'
import { Settings } from 'lucide-react'
import State from '../components/State'
import Avatar from '../components/Avatar'
import PostList from '../components/post/PostList'
import useData from '../hooks/useData'
import useAuth from '../hooks/useAuth'

export default function Profile(){
  const {id} = useParams()
  const data = useData('/users/'+encodeURIComponent(id))
  const {user} = useAuth()
  const author = data.user
  return <State data={data}>
    {author && <>
      <section className="panel author">
        <Avatar {...author}/>
        <div><span className="folio">Developer profile</span>
          <h1>{author.name}</h1>
          {author.bio && <p>{author.bio}</p>}
          <strong>{data.posts.length} published {data.posts.length===1?'article':'articles'}</strong>
          {user?._id===id && <Link to="/settings" className="more"><Settings/>Edit profile</Link>}
        </div>
      </section>
      <h2 className="heading">Published articles</h2>
      <div className="articles"><PostList data={data}/></div>
    </>}
  </State>
}
