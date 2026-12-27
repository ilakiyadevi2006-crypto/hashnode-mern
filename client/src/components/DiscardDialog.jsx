import { useEffect, useRef } from 'react'

export default function DiscardDialog({blocker}){
  const dialog = useRef()
  useEffect(()=>{
    if(blocker.state==='blocked') dialog.current.showModal()
    else dialog.current.close()
  },[blocker.state])
  return <dialog ref={dialog} className="confirm panel" aria-labelledby="discardTitle"
    onCancel={()=>blocker.reset?.()}>
    <h2 id="discardTitle">Discard unsaved changes?</h2>
    <p>Your latest changes haven’t been saved. Stay here to finish editing.</p>
    <div className="row">
      <button className="outline" onClick={blocker.reset}>Keep editing</button>
      <button className="btn destructive" onClick={blocker.proceed}>Discard changes</button>
    </div>
  </dialog>
}
