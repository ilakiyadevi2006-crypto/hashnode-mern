import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, Check } from 'lucide-react'
import useAuth from '../hooks/useAuth'
import useUnsaved from '../hooks/useUnsaved'
import DiscardDialog from '../components/DiscardDialog'
import Avatar,{validImage} from '../components/Avatar'
import api,{message} from '../api/axios'

export default function ProfileSettings(){
  const {user,updateUser} = useAuth()
  const [name,setName] = useState(user.name)
  const [bio,setBio] = useState(user.bio)
  const [avatar,setAvatar] = useState(user.avatarUrl)
  const [state,setState] = useState({})
  const dirty = name!==user.name || bio!==user.bio || avatar!==user.avatarUrl
  const {blocker} = useUnsaved(dirty)
  async function save(e){
    e.preventDefault()
    if(!name.trim()) return setState({error:'Enter a display name.'})
    if(avatar && !validImage(avatar)) return setState({error:'Use an HTTP or HTTPS image URL.'})
    setState({busy:true})
    try {
      const {data} = await api.put('/users/me',{name,bio,avatarUrl:avatar})
      updateUser(data.user)
      setName(data.user.name)
      setAvatar(data.user.avatarUrl)
      setState({saved:true})
    }catch(e){setState({error:message(e)})}
  }
  return <>
    <DiscardDialog blocker={blocker}/>
    <span className="folio">Account / Settings</span><h1 className="heading">Edit profile</h1>
    <div className="preferences">
      <form className="panel inputs" onSubmit={save}>
        <label>Display name<input required value={name} onChange={e=>setName(e.target.value)}/></label>
        <label>Biography<textarea rows={5} maxLength={200} value={bio} onChange={e=>setBio(e.target.value)} placeholder="What are you building?"/></label>
        <small>{bio.length} / 200 characters</small>
        <label>Avatar URL<input type="url" value={avatar} onChange={e=>setAvatar(e.target.value)} placeholder="https://…"/></label>
        {state.error && <p role="alert">{state.error}</p>}
        {state.saved && !dirty && <p className="feedback" role="status">Profile saved.</p>}
        <button className="btn" disabled={state.busy || !dirty}><Check/>{state.busy?'Saving…':'Save changes'}</button>
      </form>
      <section className="panel author"><Avatar name={name} avatarUrl={avatar}/>
        <div><span className="folio">Public preview</span><h2>{name}</h2><p>{bio}</p>
          <Link className="more" to={'/profile/'+user._id}>View public profile <ArrowUpRight/></Link>
        </div>
      </section>
    </div>
  </>
}
