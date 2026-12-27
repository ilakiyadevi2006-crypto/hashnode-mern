import { useEffect, useState } from 'react'
import api, { message } from '../api/axios'

export default function useData(path) {
  const [result, setResult] = useState({})
  const [version, refresh] = useState(0)
  useEffect(() => {
    if (!path) return
    const controller = new AbortController()
    api.get(path, {signal:controller.signal})
      .then(({data}) => setResult({path, ...data}))
      .catch(e => { if (!controller.signal.aborted) setResult({path,error:message(e)}) })
    return () => controller.abort()
  }, [path, version])
  return result.path === path ? {...result, retry: () => { setResult({}); refresh(version + 1) }} : {loading:true}
}

