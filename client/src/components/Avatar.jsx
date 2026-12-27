import { useState } from 'react'

export function validImage(url){
  return URL.canParse(url) && ['http:', 'https:'].includes(new URL(url).protocol)
}

export default function Avatar({name,avatarUrl}){
  const [broken,setBroken] = useState('')
  return <div className="avatar" aria-hidden="true">
    {validImage(avatarUrl) && broken!==avatarUrl ?
      <img src={avatarUrl} referrerPolicy="no-referrer" alt="" onError={()=>setBroken(avatarUrl)}/> :
      name.trim().split(/\s+/).slice(0,2).map(word=>word[0]).join('').toUpperCase()}
  </div>
}
