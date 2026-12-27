import { lazy, Suspense, useEffect } from 'react'
import { Routes, Route, Link, useLocation } from 'react-router-dom'
import Navbar from './components/layout/Navbar'
import Community from './components/layout/Community'
import ProtectedRoute from './components/layout/ProtectedRoute'
import State from './components/State'
import useData from './hooks/useData'
import Feed from './pages/Feed'
import Tags from './pages/Tags'
import AuthForm from './pages/AuthForm'
import Dashboard from './pages/Dashboard'
import Profile from './pages/Profile'
import ProfileSettings from './pages/ProfileSettings'
const PostDetail = lazy(() => import('./pages/PostDetail'))
const PostEditor = lazy(() => import('./pages/PostEditor'))

function Workspace() {
  const tags = useData('/tags')
  const {pathname} = useLocation()
  const privatePage = /^\/(dashboard|editor|settings)(\/|$)/i.test(pathname)
  const posts = useData(privatePage ? null : '/posts')
  return <div className="workspace">
    <Navbar tags={tags.tags || []}/>
    <div className={'columns'+(privatePage?' studio':'')}>
      <main id="main"><Suspense fallback={<State data={{loading:true}}/>}>
        <Routes>
          <Route path="/" element={<Feed all={posts}/>}/>
          <Route path="/tag/:slug" element={<Feed all={posts}/>}/>
          <Route path="/tags" element={<Tags data={tags}/>}/>
          <Route path="/post/:slug" element={<PostDetail/>}/>
          <Route path="/profile/:id" element={<Profile/>}/>
          <Route element={<ProtectedRoute/>}>
            <Route path="/dashboard" element={<Dashboard/>}/>
            <Route path="/editor/:id" element={<PostEditor tags={tags}/>}/>
            <Route path="/settings" element={<ProfileSettings/>}/>
          </Route>
          <Route path="*" element={<Link to="/">Page not found. Return to feed</Link>}/>
        </Routes>
      </Suspense></main>
      {!privatePage && <Community posts={posts} tags={tags}/>}
    </div>
  </div>
}
export default function App() {
  const location = useLocation()
  useEffect(() => { window.scrollTo(0,0) }, [location])
  return <Routes>
    <Route path="/login" element={<AuthForm key="login"/>}/>
    <Route path="/register" element={<AuthForm key="register" register/>}/>
    <Route path="*" element={<Workspace key={location.pathname}/>}/>
  </Routes>
}
