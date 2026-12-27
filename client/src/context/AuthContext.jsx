import { createContext, useEffect, useRef, useState } from 'react'
import api from '../api/axios'

export const AuthContext = createContext(null)
const key = 'hashnode.token'
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(!!localStorage.getItem(key))
  const [error, setError] = useState(false)
  const [expired,setExpired] = useState(false)
  const dirty = useRef(false)
  function endSession(timeout) {
    localStorage.removeItem(key)
    setUser(null)
    setError(false)
    setExpired(timeout)
  }
  function logout(){
    if (!dirty.current || window.confirm('Discard unsaved changes and log out?')) endSession(false)
  }
  useEffect(() => {
    const interceptor = api.interceptors.response.use(undefined, e=>{
      const token = localStorage.getItem(key)
      if (e.response?.status===401 && token && e.config.headers.Authorization==='Bearer '+token &&
          e.config.url!=='/auth/login') endSession(true)
      return Promise.reject(e)
    })
    const token = localStorage.getItem(key)
    if (token) api.get('/auth/me')
      .then(({ data }) => {if(localStorage.getItem(key)===token) setUser(data.user)})
      .catch(e => {if(e.response?.status!==401) setError(true)})
      .finally(() => setLoading(false))
    function sync(e){ if(e.key===key) window.location.reload() }
    window.addEventListener('storage',sync)
    return ()=>{api.interceptors.response.eject(interceptor);window.removeEventListener('storage',sync)}
  }, [])
  async function login({email,password}) {
    const { data } = await api.post('/auth/login', {email,password})
    localStorage.setItem(key, data.token)
    setUser(data.user)
    setExpired(false)
    setError(false)
  }
  async function register(fields) {
    await api.post('/auth/register', fields)
    await login(fields)
  }
  function updateUser(profile){
    setUser(current=>current?._id===profile._id ? {...current,...profile} : current)
  }
  return <AuthContext.Provider value={{user, loading, login, register, logout, updateUser, expired, dirty}}>
    {error && <div role="alert">Session unavailable. <button onClick={() => location.reload()}>Retry</button></div>}
    {children}
  </AuthContext.Provider>
}
