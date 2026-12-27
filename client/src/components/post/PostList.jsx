import { Link } from 'react-router-dom'
import PostCard from './PostCard'
import State from '../State'

export default function PostList({data,filtered}) {
  return <State data={data} empty={!data.posts?.length && (filtered ?
    <>No matching articles<Link to="/">Clear filters</Link></> : 'No articles published yet.')}>
    {data.posts?.map(post => <PostCard key={post._id} post={post}/>)}
  </State>
}
