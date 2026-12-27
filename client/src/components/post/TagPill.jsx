import { Link } from 'react-router-dom'
import { Atom, Braces, CodeXml, Palette, Globe, Hash, PanelsTopLeft, Database } from 'lucide-react'
const icons = {react:Atom, javascript:Braces, css:CodeXml, design:Palette, webdev:Globe, frontend:PanelsTopLeft, mongodb:Database}
function tone(tag){
  return 'tone'+(Object.keys(icons).indexOf(tag.slug)+1)%5
}
export function TopicIcon({tag}) {
  const Icon = Object.hasOwn(icons,tag.slug) ? icons[tag.slug] : Hash
  return <i className={'icon '+tone(tag)}><Icon/></i>
}
export default function TagPill({tag}) {
  return <Link className={'pill '+tone(tag)} to={'/tag/'+tag.slug}>#{tag.name}</Link>
}
