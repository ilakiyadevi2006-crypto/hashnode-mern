import { Navigate, Outlet, useLocation } from 'react-router-dom'
import useAuth from '../../hooks/useAuth'
import State from '../State'

export default function ProtectedRoute(){
  const { user, loading } = useAuth()
  const location = useLocation()
  if (loading) return <State data={{loading}}/>
  return user ? <Outlet key={user._id}/> : <Navigate replace to="/login" state={{from:location.pathname}}/>
}
