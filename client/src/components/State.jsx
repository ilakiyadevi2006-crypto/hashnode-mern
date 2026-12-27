import { FileSearch, CloudOff, RotateCw } from 'lucide-react'
export default function State({data, children, empty}) {
  if (data.loading) return <div role="status" aria-label="Loading" className="skeleton"><i/><i/><i/></div>
  if (data.error) return <div className="notice" role="alert"><CloudOff/>{data.error}<button onClick={data.retry}><RotateCw/>Retry</button></div>
  return empty ? <div className="notice"><FileSearch/>{empty}</div> : children
}
