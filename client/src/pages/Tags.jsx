import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import State from '../components/State'
import { TopicIcon } from '../components/post/TagPill'

export default function Tags({data}) {
  return <>
    <section className="hero"><span className="folio">02 / Topic index</span><h1>Explore <em>tags.</em></h1><p>Find articles by technology or topic.</p></section>
    <h2 className="heading">All topics</h2>
    <State data={data} empty={!data.tags?.length && 'No topics yet'}>
      <div className="taggrid">{data.tags?.map(t=>
        <Link className="panel lift" key={t._id} to={'/tag/'+t.slug}>
          <TopicIcon tag={t}/><ArrowUpRight/>
          <h2>#{t.name}</h2><p>{t.postCount} published {t.postCount===1?'article':'articles'}</p>
        </Link>)}</div>
    </State>
  </>
}
