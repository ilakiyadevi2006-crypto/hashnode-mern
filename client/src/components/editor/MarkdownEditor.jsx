import { useRef } from 'react'
import { Heading2, Bold, Italic, Link2, List, ListOrdered, Quote, CodeXml } from 'lucide-react'

const tools = [
  [Heading2,'Heading','## ','','Heading'],
  [Bold,'Bold','**','**','bold text'],
  [Italic,'Italic','_','_','italic text'],
  [Link2,'Link','[','](https://)','link text'],
  [List,'Bullet list','- ','','Item'],
  [ListOrdered,'Numbered list','1. ','','Item'],
  [Quote,'Quote','> ','','Quotation'],
  [CodeXml,'Code block','```javascript\n','\n```\n','// code']
]
export default function MarkdownEditor({value,onChange}){
  const input = useRef()
  function format([,label,left,right,sample]){
    const {selectionStart:start,selectionEnd:end} = input.current
    const before = value.slice(0,start)
    const selection = value.slice(start,end) || sample
    const block = ['Heading','Bullet list','Numbered list','Quote','Code block'].includes(label)
    if(block && before && !before.endsWith('\n')) left='\n'+left
    if(block && value[end] && value[end]!=='\n') right+='\n'
    const text = !right.startsWith('\n```') && block ?
      selection.split('\n').join('\n'+left.trimStart()) : selection
    onChange(before+left+text+right+value.slice(end))
    requestAnimationFrame(()=>{
      input.current?.focus()
      input.current?.setSelectionRange(start+left.length,start+left.length+text.length)
    })
  }
  return <div className="paper">
    <div role="group" aria-label="Markdown formatting" className="toolbar">
      {tools.map(tool=>{
        const [Icon,label]=tool
        return <button type="button" key={label} title={label} aria-label={label}
          onMouseDown={e=>e.preventDefault()} onClick={()=>format(tool)}><Icon/></button>
      })}
    </div>
    <textarea aria-label="Markdown content" value={value} ref={input} onChange={e=>onChange(e.target.value)}
      placeholder="Start writing in Markdown…" spellCheck="true"/>
  </div>
}
