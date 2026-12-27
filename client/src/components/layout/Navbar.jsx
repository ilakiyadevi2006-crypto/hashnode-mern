import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate, useSearchParams, useMatch } from 'react-router-dom'
import { LayoutDashboard, PenLine, UserRound, Settings, Search, LogOut, LogIn, Layers, Tags, Hash, Menu, X, ArrowRight, UserPlus } from 'lucide-react'
import useAuth from '../../hooks/useAuth'
import Avatar from '../Avatar'

export function Brand() {
  return <Link className="brand" to="/"><i/>hashnode</Link>
}
function Sidebar({tags, close}) {
  const {user,logout,loading} = useAuth()
  return <div className="rail">
    <div className="row"><Brand/>{close && <button aria-label="Close navigation" onClick={close}><X/></button>}</div>
    <nav aria-label="Main">
      <small>Discover</small>
      <NavLink to="/"><Layers/>Feed</NavLink>
      <NavLink to="/tags"><Tags/>Tags</NavLink>
      {user && <>
        <small>Workspace</small>
        <NavLink to="/dashboard"><LayoutDashboard/>Dashboard</NavLink>
        <NavLink to="/editor/new"><PenLine/>Write Article</NavLink>
        <NavLink to={'/profile/'+user._id}><UserRound/>My Profile</NavLink>
        <NavLink to="/settings"><Settings/>Settings</NavLink>
      </>}
      {tags.length>0 && <small>Explore topics</small>}
      {tags.slice(0,user ? 2 : 6).map(tag=><NavLink key={tag._id} to={'/tag/'+tag.slug}><Hash/>{tag.name}</NavLink>)}
      {!loading && <><small>Account</small>
        {user ? <button onClick={()=>{logout();close?.()}}><LogOut/>Log out</button> :
          <><NavLink to="/login"><LogIn/>Log in</NavLink><NavLink to="/register"><UserPlus/>Create account</NavLink></>}
      </>}
    </nav>
    <div className="waves"/>
  </div>
}

function SearchBox(){
  const [params] = useSearchParams()
  const [text,setText] = useState(params.get('search') || '')
  const input = useRef()
  const match = useMatch('/tag/:slug')
  const navigate = useNavigate()
  function search(value){
    navigate((match?.pathname || '/') + (value.trim() ? '?search='+encodeURIComponent(value.trim()) : ''))
  }
  useEffect(()=>{
    function focus(e){
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase()==='k'){
        e.preventDefault()
        input.current.focus()
      }
    }
    window.addEventListener('keydown',focus)
    return ()=>window.removeEventListener('keydown',focus)
  },[])
  return <form role="search" onSubmit={e=>{e.preventDefault();search(text)}}>
    <button aria-label="Search"><Search/></button>
    <input ref={input} aria-label="Search articles" maxLength="300" placeholder="Search articles…" value={text} onChange={e=>setText(e.target.value)}/>
    {text || params.has('search') ? <button type="button" aria-label="Clear search" onClick={()=>{setText('');search('')}}><X/></button> : <kbd>Ctrl K</kbd>}
  </form>
}

export default function Navbar({tags}) {
  const { user, loading, logout } = useAuth()
  const location = useLocation()
  const drawer = useRef()
  useEffect(()=>{drawer.current.close()},[location])
  return <>
    <a className="skip" href="#main">Skip to content</a>
    <aside className="desktop"><Sidebar tags={tags}/></aside>
    <dialog aria-label="Navigation" ref={drawer} onClick={e=>{if(e.target===drawer.current)drawer.current.close()}}>
      <Sidebar tags={tags} close={()=>drawer.current.close()}/>
    </dialog>
    <header><div className="top">
      <button className="menu" aria-label="Open navigation" onClick={()=>drawer.current.showModal()}><Menu/></button>
      <Link className="brand compact" to="/" aria-label="Hashnode home"><i/><span>hashnode</span></Link>
      <SearchBox key={location.key}/>
      {!loading && (user ? <><Link className="accountLink" to="/dashboard" title="Dashboard"><Avatar {...user}/><span>{user.name}</span></Link><button onClick={logout} aria-label="Log out"><LogOut/></button></> :
        <><Link className="login" to="/login">Log in</Link><Link className="btn" to="/register">Sign up <ArrowRight/></Link></>)}
    </div></header>
  </>
}


