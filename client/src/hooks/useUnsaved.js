import { useEffect, useRef } from 'react'
import { useBlocker, useBeforeUnload } from 'react-router-dom'
import useAuth from './useAuth'

export default function useUnsaved(changed) {
  const { dirty } = useAuth()
  const saved = useRef(false)
  useEffect(()=>{
    dirty.current = changed
    return ()=>{dirty.current=false}
  },[changed,dirty])
  useBeforeUnload(event=>{
    if(changed && !saved.current){
      event.preventDefault()
      event.returnValue = true
    }
  })
  const blocker = useBlocker(()=>changed && !saved.current)
  return {saved,blocker}
}

